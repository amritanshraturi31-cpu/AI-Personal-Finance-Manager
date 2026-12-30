
function PageHeader({ activePage }) {
  return (
    <header className="topbar">
      <div>
        <p className="breadcrumb">
          Pages / {activePage}
        </p>

        <h1>{activePage}</h1>
      </div>

      <div className="topbar-right">
        <span className="date-label">
          📅{' '}
          {new Date().toLocaleDateString('en-IN', {
            month: 'long',
            year: 'numeric',
          })}
        </span>

        <div className="top-avatar">A</div>
      </div>
    </header>
  )
}

export default PageHeader
