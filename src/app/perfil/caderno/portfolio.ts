export type Note = {id:string;lesson_id:string;task:string;answer:string;reflection:number|null;created_at:string};
export type Topic = {title:string;track:string;unit:string;task:string;order:number};
export type Activity = Topic & {id:string;versions:Note[];current:boolean};

export function organize(notes:Note[], topics:Map<string,Topic>) {
  const groups=new Map<string,Activity>();
  const missing=new Map<string,number>();
  for(const note of notes){
    const id=note.lesson_id;
    const key=JSON.stringify([id,note.task]);
    const topic=topics.get(id);
    if(!topic && !missing.has(id)) missing.set(id,missing.size+1);
    if(!groups.has(key)) groups.set(key,{
      id,title:topic?.title??("Aula indisponível "+missing.get(id)),
      track:topic?.track||"Outras aulas",unit:topic?.unit||"Sem núcleo",
      order:topic?.order??0,task:note.task,current:topic?.task===note.task,versions:[]
    });
    groups.get(key)!.versions.push(note);
  }
  for(const group of groups.values()) group.versions.sort((a,b)=>
    Date.parse(a.created_at)-Date.parse(b.created_at)||a.created_at.localeCompare(b.created_at)||a.id.localeCompare(b.id));
  return [...groups.values()].sort((a,b)=>a.track.localeCompare(b.track,"pt-BR")||
    a.unit.localeCompare(b.unit,"pt-BR")||a.order-b.order||a.title.localeCompare(b.title,"pt-BR")||Number(b.current)-Number(a.current));
}
