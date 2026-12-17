import { PDFDocument, StandardFonts, rgb } from "pdf-lib";

const pages = {
  style: {
    title:"The styling guide", name:"Nico Cruz", colour:rgb(.93,.66,.87),
    intro:"Eight pieces, twelve looks. Try the first three this weekend.",
    rows:[
      ["Friday evening","Button a black blazer over a white tee. Add wide-leg jeans","and a slim belt. Roll each cuff up to show a strip of white."],
      ["Saturday market","Wear a blue shirt open over the tee. Pair it with the jeans","and a canvas tote. Tie a bright scarf around one handle."],
      ["Sunday lunch","Tuck the blue shirt into a slip skirt and add the belt.","Wear the blazer loose over your shoulders."],
    ],
    prompt:"Your turn", note:"Swap the scarf and the belt. Which detail changes the look most?",
  },
  checklist: {
    title:"Shoot checklist", name:"Theo Bennett", colour:rgb(1,.88,.42),
    intro:"A pocket list for shooting portraits on 35mm film.",
    rows:[
      ["Before you leave","Pack film, a working light meter and spare batteries.","Confirm the meeting point, call time and rain plan."],
      ["On location","Check the background at the edges of the frame.","Meter for the face and make a note of your settings."],
      ["After the shoot","Label each roll with the date, location and film speed.","Agree when you will share the first set of selects."],
    ],
    prompt:"Field notes", note:"Location                                     Film stock                                    Exposure",
  },
  serve: {
    title:"The serve workbook", name:"Jules Carter", colour:rgb(.48,.67,.45),
    intro:"Three short drills for a repeatable ball toss.",
    rows:[
      ["Find a target","Stand at the service line. Place a spare racket on the court","where you want the toss to land, slightly ahead of you."],
      ["Repeat the toss","Toss the ball ten times without hitting it. Let it fall each time.","How many times does it land on the strings?"],
      ["Take it back","Move to the baseline. Set the target down again and repeat.","Compare both rounds, then try five easy serves."],
    ],
    prompt:"Your score", note:"Service line             /10                 Baseline             /10",
  },
};
export const dynamic = "force-static";
export const dynamicParams = false;
export const generateStaticParams = () => Object.keys(pages).map(asset=>({asset}));

// Small example downloads, independent of private store files and orders.
export async function GET(_request:Request, {params}:{params:Promise<{asset:string}>}) {
  const { asset } = await params;
  if(!Object.hasOwn(pages,asset))return new Response(null,{status:404});
  const entry=pages[asset as keyof typeof pages];
  const doc=await PDFDocument.create();
  doc.setTitle(entry.title+" | Kompi sample");
  const body=await doc.embedFont(StandardFonts.Helvetica);
  const bold=await doc.embedFont(StandardFonts.HelveticaBold);
  const page=doc.addPage([595,842]);
  const ink=rgb(.09,.09,.09);
  const line=(y:number)=>page.drawLine({start:{x:36,y},end:{x:559,y},thickness:.8,color:ink});
  const label=(text:string,x:number,y:number,size=15,weight=false)=>page.drawText(text,{x,y,font:weight?bold:body,color:ink,size});
  page.drawRectangle({x:0,y:617,width:595,height:225,color:entry.colour});
  label("Kompi",36,783,24,true);
  label("SAMPLE  /  01",466,786,12,true);
  line(763);
  label(entry.title,36,691,47,true);
  label(entry.intro,37,650,17);
  entry.rows.forEach(([heading,first,second],i)=>{
    const y=563-123*i;
    label("0"+(i+1),36,y,19,true);
    label(heading,93,y,22,true);
    label(first,93,y-31);
    label(second,93,y-52);
    line(y-82);
  });
  label(entry.prompt,36,188,21,true);
  label(entry.note,36,154);
  line(108);
  label(entry.name,36,55,15,true);
  label("Example product from a Kompi Card",341,55,13);
  return new Response(new Uint8Array(await doc.save()),{headers:{
    "Content-Type":"application/pdf",
    "Content-Disposition":'attachment; filename="kompi-'+asset+'-sample.pdf"',
    "X-Robots-Tag":"noindex",
  }});
}
