// Starter courses. Using one copies its lessons into a new draft to edit.
import type { CoverId } from "./course-covers";

export type CourseTemplate = { id: string; title: string; cover: CoverId; category: string; description: string; lessons: { title: string; body: string }[] };

export const COURSE_TEMPLATES: CourseTemplate[] = [
  {
    id: "building-ai-agents",
    title: "Building AI Agents",
    cover: "knot",
    category: "Technology",
    description: "Build a research assistant that finds sources, checks its work and brings you a brief to review.",
    lessons: [
      { title: "Welcome", body: "In this course, you’ll build a research assistant from scratch. Give it a topic and it will find sources, compare evidence and draft a short brief for you to review.\n\nBefore you start, think of a research task you repeat every week. You’ll use it as your first test." },
      { title: "What makes an agent?", body: "A chatbot replies to a message. An agent can also choose a tool, observe the result and decide what to do next.\n\nGive your assistant a clear stopping point. For our brief, that’s three supported findings and a list of unanswered questions." },
      { title: "Design the workflow", body: "Write the steps on paper first. Start with a question, search for sources, compare the results, then write a draft.\n\nDecide where the assistant must pause. In this workflow, you review the draft before anyone else sees it." },
      { title: "Connect your tools", body: "Start with a read-only search tool. Specify its inputs and the format you expect back. Return a title, a URL and a short excerpt for every result.\n\nTry a query with no matches. The assistant should ask you to refine it." },
      { title: "Build your first agent", body: "Set a small budget for research. Let the assistant run two searches, compare the sources and return the strongest three findings.\n\nAsk for a source alongside each claim. If the sources disagree, flag the difference for review." },
      { title: "Test and refine", body: "Run three tests. Try a clear request, an ambiguous topic and a question where evidence is scarce.\n\nCheck that every source is relevant, every claim is supported and the assistant stops when you expect it to." },
    ],
  },
  {
    id: "portrait-photography",
    title: "Portrait Photography",
    cover: "portrait",
    category: "Photography",
    description: "Use natural light, direction and framing to shoot a distinctive set of portraits.",
    lessons: [
      { title: "Find your light", body: "Stand near a large window. Watch how the shadows change as you turn your subject towards the light." },
      { title: "Choose a lens", body: "Compare two focal lengths while keeping the face the same size in the frame. Move your feet to match the crop." },
      { title: "Direct your subject", body: "Give one direction at a time. Start with the hands, then ask for a small shift in the gaze." },
      { title: "Build a contact sheet", body: "Choose a wide shot, a close portrait and one frame that catches your subject moving." },
    ],
  },
  {
    id: "dj-fundamentals",
    title: "DJ Fundamentals",
    cover: "record",
    category: "Music",
    description: "Learn how to count beats, match tracks and record your first short mix.",
    lessons: [
      { title: "Inside the booth", body: "Follow the signal from the deck to the mixer. Use headphones to cue your second track before bringing it into the mix." },
      { title: "Count the beat", body: "Count groups of four. Mark the first beat each time a new phrase begins." },
      { title: "Set your cue points", body: "Pick the first clean kick in each track. Save it as your starting point." },
      { title: "Blend two tracks", body: "Match the tempo. Bring in the second track slowly and listen for the kicks drifting apart." },
      { title: "Record a short mix", body: "Record three tracks and listen back without touching the controls. Write down the two transitions to revisit." },
    ],
  },
  {
    id: "the-perfect-serve",
    title: "The Perfect Serve",
    cover: "tennis",
    category: "Sport",
    description: "Use a repeatable toss and a balanced finish to improve your tennis serve.",
    lessons: [
      { title: "Set your stance", body: "Stand side-on behind the baseline and relax your grip. Start with a slow practice swing." },
      { title: "A consistent toss", body: "Try ten tosses without swinging. Aim to land the ball just inside the court." },
      { title: "Make contact", body: "Reach up to the ball. Start slowly and check that you can finish in balance." },
      { title: "Build a routine", body: "Pick one target and hit two sets of five serves. Record your accuracy before increasing speed." },
    ],
  },
  {
    id: "everyday-mobility",
    title: "Everyday Mobility",
    cover: "move",
    category: "Movement",
    description: "Create a gentle movement practice that fits into a short break.",
    lessons: [
      { title: "Set up your space", body: "Choose a quiet room with enough space to move comfortably." },
      { title: "Start a sequence", body: "Pick three movements you already enjoy. Choose a comfortable pace." },
      { title: "Make it a habit", body: "Pick one regular break and put your movement practice on the calendar." },
    ],
  },
  {
    id: "personal-styling",
    title: "Personal Styling",
    cover: "style",
    category: "Fashion",
    description: "Build a capsule wardrobe around colours and silhouettes you love.",
    lessons: [
      { title: "Start with favourites", body: "Choose three items you wear most often. What do they have in common?" },
      { title: "Build a palette", body: "Choose two neutrals and a contrasting accent from your existing wardrobe." },
      { title: "Find a silhouette", body: "Balance a loose fit with a more fitted piece. Photograph two variations side by side." },
      { title: "Style the details", body: "Try one accessory at a time and compare how it changes the overall look." },
      { title: "Make a lookbook", body: "Photograph five outfits in the same light. Save them in an album for busy mornings." },
    ],
  },
];
