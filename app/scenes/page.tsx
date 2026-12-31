export const dynamic = "force-static";
export const revalidate = 120;
import SectionHead from "@/components/SectionHead";
import SmartVideo from "@/components/SmartVideo";
import { getGallery, getPage } from "@/lib/queries";
import { pageMetadata } from "@/lib/page-metadata";
export async function generateMetadata(){return pageMetadata("scenes","LED Lighting Scenes & Applications","Explore decorative LED lighting scenes for smart homes, retail stores, hotels, resorts and commercial interiors, with OEM/ODM support.");}
const defaults=["Smart Home","Modern Office","Retail Store","Hotel & Resort","Medical Facility","Warehouse & Factory","School & Campus","Gallery & Museum"];
export default async function Scenes(){const[uploaded,page]=await Promise.all([getGallery("scene"),getPage("scenes")]);const scenes=uploaded.length?uploaded:defaults.map((title,index)=>({id:`scene-${index}`,title,caption:"Tailored lighting solutions for this environment.",media_url:"",media_type:"image" as const,collection:"scene" as const,sort_order:index,published:true}));return <><section className="page-hero"><div className="container"><SectionHead as="h1" kicker={page?.eyebrow||"Application Gallery"} title={page?.heading||"Lighting Scenes"} description={page?.body}/></div></section><section className="section"><div className="container"><div className="scene-page-grid">{scenes.map(scene=><article className="scene-card scene-card-large square-scene" key={scene.id}>{scene.media_url&&(scene.media_type==="video"?<SmartVideo src={scene.media_url} title={scene.title}/>:<img src={scene.media_url} alt={scene.title}/>)}<div className="scene-overlay"><span className="scene-tag">Application</span><h2>{scene.title}</h2><p>{scene.caption}</p></div></article>)}</div></div></section></>}
