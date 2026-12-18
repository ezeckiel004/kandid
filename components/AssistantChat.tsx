"use client";

import { useEffect, useMemo, useRef, useState, type ChangeEvent } from "react";
import {
  AlertCircle,
  Bot,
  FileText,
  ImagePlus,
  Lightbulb,
  MessageSquare,
  RotateCcw,
  Send,
  Sparkles,
  Target,
  X,
} from "lucide-react";
import { useAppState } from "./AppStateProvider";
import { ApiError, api, apiEnabled } from "@/lib/api";
import { storage } from "@/lib/storage";
import { generateReply } from "@/lib/ai";
import type { ChatMessage } from "@/lib/types";

const QUICK_PROMPTS = [
  {
    icon: FileText,
    label: "Rédige une lettre de motivation pour EPFL",
    text: "Rédige une lettre de motivation pour la bourse EPFL Excellence Fellowship.",
  },
  {
    icon: MessageSquare,
    label: "Prépare mon entretien avec Vibecro",
    text: "Prépare mon entretien avec Vibecro pour le poste de développeur React Native.",
  },
  {
    icon: Target,
    label: "Analyse l'offre de Yango Tech",
    text: "Analyse l'offre de Yango Tech : poste TypeScript à distance, équipe produit, test technique de quatre heures.",
  },
  {
    icon: Lightbulb,
    label: "Quelles sont mes priorités cette semaine ?",
    text: "Aide-moi à prioriser mes candidatures et relances cette semaine.",
  },
];

function RichText({ text }: { text: string }) {
  const parts = useMemo(() => text.split(/(\*\*[^*]+\*\*)/g), [text]);
  return (
    <>
      {parts.map((part, index) =>
        part.startsWith("**") && part.endsWith("**") ? (
          <strong key={index}>{part.slice(2, -2)}</strong>
        ) : (
          <span key={index}>{part}</span>
        ),
      )}
    </>
  );
}

interface PendingImage {
  name: string;
  mimeType: "image/jpeg" | "image/png" | "image/webp";
  data: string;
  dataUrl: string;
}

export function AssistantChat() {
  const { applications, profile, focus } = useAppState();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const [pendingImage, setPendingImage] = useState<PendingImage | null>(null);
  const [imageError, setImageError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [suggestions, setSuggestions] = useState<string[]>([
    "Rédige une lettre pour Digital Future Lab",
    "Prépare mon entretien Vibecro",
    "Analyse la bourse EPFL",
  ]);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const timers = useRef<number[]>([]);

  const greeting = useMemo<ChatMessage>(
    () => ({
      id: "welcome",
      role: "assistant",
      content: `Bonjour ${profile.name.split(" ")[0] ?? profile.name}. Je suis votre assistant candidatures. Je peux rédiger une lettre de motivation, préparer un entretien ou analyser une offre.${String.fromCharCode(10, 10)}Votre suivi contient ${applications.length} dossiers, dont ${applications.filter((app) => app.type !== "emploi").length} bourses et programmes. Par quoi commence-t-on ?`,
      createdAt: Date.now(),
    }),
    [applications, profile.name],
  );

  useEffect(() => {
    const stored = storage.loadChat();
    setMessages(stored.length > 0 ? stored : [greeting]);
    // Le message d'accueil est calculé une seule fois au montage.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (messages.length > 0) storage.saveChat(messages);
  }, [messages]);

  useEffect(() => {
    const element = scrollRef.current;
    if (element) element.scrollTop = element.scrollHeight;
  }, [messages, typing]);

  useEffect(() => {
    return () => {
      timers.current.forEach((timer) => window.clearTimeout(timer));
    };
  }, []);

  const pickImage = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setImageError(null);

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setImageError("Format accepté : JPG, PNG ou WebP.");
      return;
    }
    if (file.size > 4 * 1024 * 1024) {
      setImageError("L’image dépasse 4 Mo. Choisissez une image plus légère.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result ?? "");
      const comma = dataUrl.indexOf(",");
      if (comma < 0) {
        setImageError("Lecture de l’image impossible.");
        return;
      }
      setPendingImage({
        name: file.name,
        mimeType: file.type as PendingImage["mimeType"],
        data: dataUrl.slice(comma + 1),
        dataUrl,
      });
    };
    reader.onerror = () => setImageError("Lecture de l’image impossible.");
    reader.readAsDataURL(file);
  };

  const send = (raw: string) => {
    const image = pendingImage;
    const text = raw.trim() || (image ? "Analyse cette offre." : "");
    if (!text || typing) return;

    const userMessage: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      content: text,
      createdAt: Date.now(),
      ...(image ? { imageUrl: image.dataUrl } : {}),
    };
    const history = messages
      .filter((message) => message.id !== "welcome")
      .slice(-10)
      .map((message) => ({ role: message.role, content: message.content.slice(0, 4000) }));

    setMessages((current) => [...current, userMessage]);
    setInput("");
    setPendingImage(null);
    setImageError(null);
    setTyping(true);

    if (apiEnabled) {
      void api
        .assistantChat({
          message: text,
          history,
          ...(image ? { image: { mimeType: image.mimeType, data: image.data } } : {}),
        })
        .then(({ reply, imageUrl }) => {
          if (image && imageUrl) {
            setMessages((current) =>
              current.map((message) =>
                message.id === userMessage.id ? { ...message, imageUrl } : message,
              ),
            );
          }
          const assistantMessage: ChatMessage = {
            id: `a-${Date.now()}`,
            role: "assistant",
            content: reply,
            createdAt: Date.now(),
          };
          setMessages((current) => [...current, assistantMessage]);
        })
        .catch((error) => {
          const assistantMessage: ChatMessage = {
            id: `a-${Date.now()}`,
            role: "assistant",
            content:
              error instanceof ApiError
                ? error.message
                : "L’assistant n’a pas pu répondre. Vérifiez votre connexion et réessayez.",
            createdAt: Date.now(),
          };
          setMessages((current) => [...current, assistantMessage]);
        })
        .finally(() => setTyping(false));
      return;
    }

    const timer = window.setTimeout(() => {
      const reply = generateReply(text, {
        applications,
        profileName: profile.name,
        targetRole: profile.targetRole,
      });
      const assistantMessage: ChatMessage = {
        id: `a-${Date.now()}`,
        role: "assistant",
        content: reply.content,
        createdAt: Date.now(),
      };
      setMessages((current) => [...current, assistantMessage]);
      setSuggestions(reply.suggestions);
      setTyping(false);
    }, 850);

    timers.current.push(timer);
  };

  const reset = () => {
    storage.clearChat();
    setMessages([greeting]);
    setSuggestions([
      "Rédige une lettre pour Digital Future Lab",
      "Prépare mon entretien Vibecro",
      "Analyse la bourse EPFL",
    ]);
  };

  return (
    <div className="chat-shell">
      <div className="glass chat-card">
        <div className="chat-head">
          <span className="ai-avatar">
            <Sparkles size={17} />
          </span>
          <div>
            <strong>Assistant candidatures</strong>
            <small>
              <span className="live-dot" />
              {apiEnabled
                ? "Propulsé par Gemini · contexte de votre suivi"
                : "Simulation locale · aucune connexion externe"}
            </small>
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={reset}
            aria-label="Nouvelle conversation"
            title="Nouvelle conversation"
            style={{ marginLeft: "auto", width: 34, height: 34 }}
          >
            <RotateCcw size={15} />
          </button>
        </div>

        <div className="chat-scroll" ref={scrollRef}>
          {messages.map((message) =>
            message.role === "assistant" ? (
              <div className="msg assistant" key={message.id}>
                <span className="mini-avatar">
                  <Bot size={13} />
                </span>
                <div className="bubble">
                  <RichText text={message.content} />
                </div>
              </div>
            ) : (
              <div className="msg user" key={message.id}>
                <span className="mini-avatar">KE</span>
                <div className="bubble">
                  {message.imageUrl ? (
                    <img className="chat-image" src={message.imageUrl} alt="Offre importée" />
                  ) : null}
                  {message.content}
                </div>
              </div>
            ),
          )}

          {typing ? (
            <div className="msg assistant">
              <span className="mini-avatar">
                <Bot size={13} />
              </span>
              <div className="bubble typing" aria-label="L'assistant écrit">
                <i />
                <i />
                <i />
              </div>
            </div>
          ) : null}
        </div>

        <div className="chat-input-zone">
          <div className="suggestions">
            {suggestions.map((suggestion) => (
              <button
                key={suggestion}
                type="button"
                className="suggestion"
                onClick={() => send(suggestion)}
              >
                {suggestion}
              </button>
            ))}
          </div>

          {pendingImage ? (
            <div className="chat-attachment">
              <img src={pendingImage.dataUrl} alt="Aperçu de l’image" />
              <span>{pendingImage.name}</span>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setPendingImage(null)}
                aria-label="Retirer l’image"
              >
                <X size={13} />
              </button>
            </div>
          ) : null}

          {imageError ? (
            <span className="error-text">
              <AlertCircle size={13} />
              {imageError}
            </span>
          ) : null}

          <form
            className="composer"
            onSubmit={(event) => {
              event.preventDefault();
              send(input);
            }}
          >
            {apiEnabled ? (
              <>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  hidden
                  onChange={pickImage}
                />
                <button
                  type="button"
                  className="composer-attach"
                  onClick={() => fileInputRef.current?.click()}
                  aria-label="Joindre une image d’offre"
                  title="Joindre une image d’offre"
                  disabled={typing}
                >
                  <ImagePlus size={17} />
                </button>
              </>
            ) : null}
            <textarea
              rows={1}
              value={input}
              placeholder="Écrivez votre demande : lettre, entretien, analyse d'offre…"
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey) {
                  event.preventDefault();
                  send(input);
                }
              }}
              aria-label="Message à l'assistant"
            />
            <button
              type="submit"
              className="send-btn"
              disabled={(!input.trim() && !pendingImage) || typing}
              aria-label="Envoyer le message"
            >
              <Send size={16} />
            </button>
          </form>
          <p className="small muted" style={{ fontSize: 10.5 }}>
            {apiEnabled
              ? "Réponses générées par une IA à partir de votre profil et de vos candidatures. Vous pouvez joindre une image d’offre. Vérifiez toujours le texte avant de l’envoyer."
              : "Les réponses sont générées par des règles simples, sans appel réseau. Vérifiez toujours le texte avant de l’envoyer."}
          </p>
        </div>
      </div>

      <aside className="chat-aside">
        <div className="glass aside-card">
          <h4>Demandes rapides</h4>
          <div className="prompt-list">
            {QUICK_PROMPTS.map((prompt) => {
              const Icon = prompt.icon;
              return (
                <button
                  key={prompt.label}
                  type="button"
                  className="prompt-btn"
                  onClick={() => send(prompt.text)}
                >
                  <Icon size={14} />
                  {prompt.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="glass aside-card">
          <h4>Contexte chargé</h4>
          <div className="setting-row" style={{ paddingTop: 0 }}>
            <div>
              <strong>{applications.length} dossiers</strong>
              <small>Emplois, bourses et programmes</small>
            </div>
          </div>
          <div className="setting-row">
            <div>
              <strong>{applications.filter((app) => app.status === "entretien").length} entretiens</strong>
              <small>À préparer cette semaine</small>
            </div>
          </div>
          <div className="setting-row">
            <div>
              <strong>Contexte : {focus === "tous" ? "tous profils" : focus === "emploi" ? "emploi" : "bourses"}</strong>
              <small>Changez le profil dans l&apos;en-tête</small>
            </div>
          </div>
        </div>

        <div className="glass aside-card">
          <h4>Comment obtenir un bon résultat</h4>
          <p className="tip">
            Nommez <b>l&apos;organisation</b> et le <b>type de dossier</b>. Pour une analyse, collez
            le texte de l&apos;offre ou joignez une image. Pour une lettre, ajoutez un exemple concret
            de projet.
          </p>
        </div>
      </aside>
    </div>
  );
}
