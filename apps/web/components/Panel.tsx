export function Panel({title,children}:{title:string;children:React.ReactNode}) { return <section className="card"><h2 className="mb-3 text-lg font-bold">{title}</h2>{children}</section>; }
