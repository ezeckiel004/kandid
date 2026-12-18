export function LandingPreview() {
  const bars = [38, 54, 30, 72, 58, 92];

  return (
    <div className="preview-wrap">
      <div className="preview-glow" aria-hidden="true" />
      <div className="preview" role="img" aria-label="Aperçu du tableau de bord Candidatures IA">
        <div className="preview-bar">
          <i />
          <i />
          <i />
          <span>candidatures.app / tableau de bord</span>
        </div>

        <div className="preview-body">
          <div className="preview-stats">
            <div className="preview-stat">
              <b>14</b>
              <small>Candidatures</small>
            </div>
            <div className="preview-stat">
              <b>3</b>
              <small>Entretiens</small>
            </div>
            <div className="preview-stat">
              <b>36 %</b>
              <small>Taux de réponse</small>
            </div>
          </div>

          <div className="preview-chart">
            <div className="preview-chart-head">
              <span>Envois par mois</span>
              <span>6 derniers mois</span>
            </div>
            <div className="preview-bars">
              {bars.map((height, index) => (
                <i key={index} style={{ height: `${height}%` }} />
              ))}
            </div>
          </div>

          <div>
            <div className="preview-row">
              <span className="preview-avatar">BE</span>
              <div>
                <p>Bourse Exemple</p>
                <small>Bourse · Paris</small>
              </div>
              <span className="mini-status">Envoyée</span>
            </div>
            <div className="preview-row">
              <span className="preview-avatar">SE</span>
              <div>
                <p>Startup Exemple · React Native</p>
                <small>Entretien le 12 déc.</small>
              </div>
              <span className="mini-status">Entretien</span>
            </div>
          </div>
        </div>
      </div>

      <div className="preview-float">
        <span className="avatar" style={{ width: 28, height: 28, fontSize: 11 }}>
          IA
        </span>
        <span>
          <b>Lettre prête</b> · Bourse Exemple
        </span>
      </div>
    </div>
  );
}
