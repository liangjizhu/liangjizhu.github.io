// The top of every page except the home page. `picture` is one of
// "peak", "fjord", "drone", or nothing.
export default function PageHead({ title, text, picture, narrow, children }) {
  return (
    <header className={`head${picture ? ` head-${picture}` : ''}`}>
      {(picture === 'peak' || picture === 'fjord') && (
        <div className="head-land" aria-hidden="true">
          <img src={`/scene/${picture}.webp`} alt="" />
        </div>
      )}
      <div className={`wrap head-row${narrow ? ' post' : ''}`}>
        <div className="head-text">
          <h1>{title}</h1>
          {text && <p className="lead">{text}</p>}
          {children}
        </div>
        {picture === 'drone' && (
          <img className="drone" src="/scene/drone.webp" alt="" width="1051" height="587" />
        )}
      </div>
    </header>
  );
}
