// The top of every page except the home page. `picture` is one of
// "peak", "fjord", "drone", "road", "seabed", or nothing.
const wide = { road: '/scene/road.webp', seabed: '/scene/seabed.webp' };

export default function PageHead({ title, text, picture, narrow, children }) {
  return (
    <header className={`head${picture ? ` head-${picture}` : ''}`}>
      {wide[picture] && <img className="head-wide" src={wide[picture]} alt="" />}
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
          <img className="drone" src="/scene/drone.webp" alt="" width="471" height="297" />
        )}
      </div>
    </header>
  );
}
