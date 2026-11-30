import Link from 'next/link';

const errors:Record<string,string>={
  validation:'Check the highlighted field values and try again.',
  action:'Choose a save or publication action.',
  availability:'Choose Available before publishing a reserved, archived or unavailable property.',
  privateStatus:'Use Unpublish to change a public listing to a private status.',
  description:'Add a property description before publishing.',
  source:'Resolve the source listing status in Property Importer before publishing.',
  stale:'This listing has changed. Reload it before saving.',
  duplicate:'A property already uses that reference or URL slug.',
  confirmation:'Enter the exact property reference to confirm deletion.',
  busy:'A background import is active. Wait for it to finish or cancel the pending job.',
  permission:'Your account no longer has permission to change this listing.',
  media:'The photo selection has changed. Reload the gallery before saving.',
  save:'The database could not save these changes. Your last saved version is intact.',
};
const messages:Record<string,string>={draft:'Draft saved. This property is private.',publish:'Property published.',save:'Changes saved.',unpublish:'Property unpublished. The listing and its photographs are retained.'};

export function PublicationNotice({error,saved,field,path}:{error?:string;saved?:string;field?:string;path?:string}){
  if(error)return <p role="alert" className="validation-error">{error==='validation'&&field?'Check the value for '+field.replaceAll('_',' ')+'.':errors[error]??errors.save}</p>;
  if(saved)return <p role="status" className="setup-notice">{messages[saved]??'Property saved.'} {path&&<Link className="text-link" href={path}>View Published Property</Link>}</p>;
  return null;
}
export function PublicationControls({published}:{published:boolean}){
  return <div>
    <p>{published?'This property is public. Saving changes keeps its publication status.':'Publish Property confirms you have verified availability and makes this listing visible in the public catalogue.'}</p>
    <div className="toolbar">{published?<><button className="button primary" name="intent" value="save">Save changes</button>
      <button className="button secondary" name="intent" value="unpublish">Unpublish</button></>:<>
      <button className="button secondary" name="intent" value="draft">Save as Draft</button>
      <button className="button primary" name="intent" value="publish">Publish Property</button></>}</div>
  </div>;
}
