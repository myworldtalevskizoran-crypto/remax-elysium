export function publicationError(error:{code:string;message:string}){
  if(error.code==='23505')return 'duplicate';
  if(error.code==='42501'||error.message.includes('Administration required'))return 'permission';
  if(/Reload|listing changed|property was edited|no rows/i.test(error.message))return 'stale';
  if(error.message.includes('Choose Available'))return 'availability';
  if(error.message.includes('private status'))return 'privateStatus';
  if(error.message.includes('description'))return 'description';
  if(error.message.includes('source status'))return 'source';
  if(error.message.includes('confirmation does not match'))return 'confirmation';
  if(error.message.includes('active import job'))return 'busy';
  if(/original photo|photos|media selection/i.test(error.message))return 'media';
  return 'save';
}
