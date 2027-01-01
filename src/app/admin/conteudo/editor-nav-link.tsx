"use client";
export function EditorNavLink({target,children}:{target:string;children:React.ReactNode}){
 return <a href={"#"+target} onClick={()=>{const section=document.getElementById(target);if(section instanceof HTMLDetailsElement)section.open=true;}}>{children}</a>;
}
