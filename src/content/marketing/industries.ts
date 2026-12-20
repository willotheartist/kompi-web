import type { MarketingPageData } from "@/components/cine/page-types";

const APP = "https://app.kompi.app";
const F = "/customers-site/film/";

type Industry = {
  slug: string;
  label: string;
  title: string;
  description: string;
  film: string;
  hero: [string, string, string];
  intro: string;
  points: string[];
  whyHeading: string;
  why: string[];
  bullets: string[];
  uses: { art: string; title: string; text: string }[];
  steps: { title: string; text: string }[];
  split: { heading: string; body: string[]; bullets?: string[]; art: string };
  tipsTitle: string;
  tips: string[];
  faqs: [string, string][];
  related: { title: string; text: string; href: string; art: string }[];
  finale: [string, string, string];
};

const SHARED_FAQS: [string, string][] = [
  ["Can I change a QR code after it's printed?", "Yes, if you save it as a dynamic QR code. It points to a Kompi short link, so you can change the destination from your dashboard and the printed code keeps working. Static codes always open the address they were made with."],
  ["Is there a free plan?", "Yes. Free includes 1 Kompi Card, 5 saved QR codes and 20 short links per workspace, with no payment details needed. Paid plans start at £9.99 a month."],
];

const INDUSTRIES: Industry[] = [
  {
    slug: "hospitality",
    label: "Hospitality",
    title: "QR menus and QR codes for restaurants, cafés, bars and hotels · Kompi",
    description: "Put your menu, bookings and offers behind QR codes you can update without reprinting. Kompi gives restaurants, cafés, bars and hotels QR menus, branded codes, staff Cards and scan analytics.",
    film: F + "small-business",
    hero: ["Tables, rooms,", "one", "scan."],
    intro: "Give guests your menu, booking link, Wi-Fi details and today's offer from one QR code on the table. Change prices or dishes in seconds, and see which tables, posters and campaigns get scanned.",
    points: ["QR menus with your logo and colours", "Codes you can update after printing", "Scan counts by placement"],
    whyHeading: "Menus change. Your printed codes shouldn't have to.",
    why: [
      "Hospitality runs on change: a dish sells out, a price moves, a seasonal menu arrives, happy hour starts. Printed menus and table tents can't keep up, and reprinting them costs time and money.",
      "With Kompi, the code on the table points to a page you control. Build a QR menu with sections, dishes and prices, add your logo and colours, and edit it whenever you need. Guests always see the current version.",
      "The same workspace covers everything else guests ask for: a Kompi Card with your booking link, opening hours and socials, branded codes for posters and room cards, and short links for your newsletter and Instagram.",
    ],
    bullets: ["QR menus with sections, items, prices and descriptions", "Your logo, accent colour and background colour", "A scan count for every menu", "Dynamic QR codes for table tents, posters and room cards", "A Kompi Card for bookings, hours, Wi-Fi and reviews"],
    uses: [
      { art: "qr", title: "Table QR menus", text: "One code per table, bar or terrace. Update dishes and prices without reprinting a single tent card." },
      { art: "pass", title: "A Card for guests", text: "Bookings, opening hours, directions, socials and a message button on one page for your bio and receipts." },
      { art: "camera", title: "Posters and offers", text: "Give each window poster or event flyer its own dynamic code and compare which placements get scanned." },
      { art: "key", title: "Hotel room cards", text: "Point one printed code at Wi-Fi details, breakfast times and local tips, and update it by season." },
    ],
    steps: [
      { title: "Build your menu", text: "Create a QR menu in your dashboard, add sections and dishes with prices, then add your logo and colours." },
      { title: "Make your codes", text: "Generate a branded QR code for each table area or venue. Choose dot styles, colours and a frame label like “Scan for menu”." },
      { title: "Print and place", text: "Download print-ready PNG, SVG or PDF files at up to 8,192 pixels wide. Test the printed proof on two phones." },
      { title: "Update and measure", text: "Edit the menu whenever it changes and check which codes get scanned the most." },
    ],
    split: {
      heading: "Your whole guest journey, one dashboard.",
      body: ["Guests scan the table code to read the menu, tap your Card to book again, and follow your Instagram from the same page. Each step lives in one Kompi workspace, so changes take seconds and nothing gets out of sync.", "Running more than one venue? Give each location its own menu and codes, or its own workspace, and keep the reports separate."],
      art: "shop",
    },
    tipsTitle: "QR menu tips for busy venues",
    tips: ["Print codes at least 2 cm wide for table tents, larger for walls", "Add a frame label so guests know what they'll get", "Keep your Wi-Fi password off public posters", "Test scanning in dim evening light", "Use one dynamic code per placement to compare them"],
    faqs: [
      ["How do I make a QR code menu for my restaurant?", "Create a QR menu in your Kompi dashboard, add sections, dishes and prices, then add your logo and colours. Kompi gives you a link and a QR code to print on tables, windows and receipts."],
      ["Can I update menu prices after printing the QR codes?", "Yes. Edit the menu in your dashboard and the change is live straight away. The printed code doesn't change."],
      ["Can each venue have its own menu?", "Yes. Create a separate menu and set of codes for each location, or keep each venue in its own workspace with its own plan."],
      ["Do guests need an app to scan the code?", "No. Most phone cameras read QR codes directly, and the menu opens as a normal web page."],
    ],
    related: [
      { title: "Restaurant QR codes", text: "Everything about QR codes for menus and tables.", href: "/qr-code/for-restaurant", art: "qr" },
      { title: "Small businesses", text: "Sample Cards for studios, shops and cafés.", href: "/customers/small-business", art: "shop" },
      { title: "Dynamic QR codes", text: "Print once, update forever.", href: "/qr-code/dynamic", art: "key" },
    ],
    finale: ["Fresh menus.", "Same", "code."],
  },
  {
    slug: "retail-ecommerce",
    label: "Retail and e-commerce",
    title: "QR codes, short links and link in bio for retail and e-commerce · Kompi",
    description: "Connect shop windows, packaging and social posts to the right product page. Kompi gives retailers branded QR codes, trackable short links and a link in bio page with a built-in store.",
    film: F + "brands",
    hero: ["From shelf", "to", "cart."],
    intro: "Link packaging, shelf talkers and window displays to the right product page with codes you can update. Track which channel sends shoppers, and sell digital extras straight from your bio.",
    points: ["Branded codes for packaging and displays", "A short link per channel", "Store built into your Card"],
    whyHeading: "Every physical touchpoint can be a link to your shop.",
    why: [
      "Shoppers see your brand on packaging, receipts, window displays and swing tags long before they visit your website. A QR code turns each of those moments into a path back to your shop.",
      "Kompi QR codes carry your logo and colours, and dynamic codes can be pointed at a new product, sale or restock page without reprinting the packaging. Short links do the same job in captions, emails and influencer posts.",
      "Your Kompi Card gives social followers one page with your shop, new arrivals, stockists and support links, and can sell digital products like gift guides or styling sessions directly.",
    ],
    bullets: ["Branded QR codes for packaging, shelves and receipts", "Dynamic codes that move from launch to sale pages", "Short links per influencer, email and ad", "Visits by referrer, country, device and campaign", "A link in bio page with your store and new arrivals"],
    uses: [
      { art: "shop", title: "Packaging and swing tags", text: "Send shoppers to care guides, reorder pages or a loyalty sign-up from the product itself." },
      { art: "camera", title: "Window and in-store displays", text: "One code per display, updated with each campaign. Compare which windows get scanned." },
      { art: "chain", title: "Influencer links", text: "Give each creator their own short link to the same product and see who drove the visits." },
      { art: "pass", title: "Link in bio for your shop", text: "New arrivals, best sellers, stockists and returns help on one page that's easy to update." },
    ],
    steps: [
      { title: "Set up your Card", text: "Create a Kompi Card with links to your shop, collections, stockists and support." },
      { title: "Create channel links", text: "Make a short link for each channel, creator or campaign, with UTM tags if you use Google Analytics." },
      { title: "Design your codes", text: "Generate branded dynamic QR codes for packaging, displays and receipts." },
      { title: "Compare and adjust", text: "Check which links and codes drive visits, and update destinations as campaigns change." },
    ],
    split: { heading: "Packaging that keeps up with your catalogue.", body: ["Packaging runs are printed months ahead. A dynamic QR code means the code on the box can point to the current version of the product page, a how-to video or a seasonal promotion, long after it ships.", "When a product is discontinued, point its code at the replacement instead of a dead page."], art: "qr" },
    tipsTitle: "Retail QR code tips",
    tips: ["Leave a quiet border around the code on busy packaging", "Say what the scan does: “Scan for care guide”", "Use SVG or PDF for professional print", "Give each placement its own code to compare them", "Check the destination works on mobile data, not just Wi-Fi"],
    faqs: [
      ["Can I put my logo in the QR code?", "Yes. Add your logo, choose dot styles and colours, and add a frame with a label. Always test the final design on a few phones before printing."],
      ["What file formats can I download?", "PNG at up to 8,192 pixels wide and 300 DPI, SVG and PDF. Use SVG or PDF for professional print."],
      ["Can I track which influencer drove sales?", "Kompi tracks visits per short link, so giving each creator their own link shows who sent the traffic. Sales tracking on your own shop depends on your e-commerce platform; add UTM tags to connect the two."],
      ["Can I sell from Kompi?", "You can sell digital products, bookings, paid links and tips from your Kompi Card. For physical stock, link to your existing online shop."],
    ],
    related: [
      { title: "Brands", text: "How brands run launches across channels.", href: "/customers/brands", art: "chain" },
      { title: "QR codes with logo", text: "Design branded codes that still scan.", href: "/qr-code/with-logo", art: "qr" },
      { title: "UTM builder", text: "Tag links for Google Analytics.", href: "/tools/utm-builder", art: "key" },
    ],
    finale: ["From shelf", "to", "cart."],
  },
  {
    slug: "professional-services",
    label: "Professional services",
    title: "Digital business cards and booking links for consultants and professionals · Kompi",
    description: "A digital business card with your services, booking link and contact details. Kompi helps consultants, accountants, lawyers and coaches take paid bookings and track enquiries.",
    film: F + "agencies",
    hero: ["Your expertise.", "One", "Card."],
    intro: "Replace the paper business card with a page that books meetings. Share your services, credentials and contact details, take paid consultations and let prospects save your details in one tap.",
    points: ["Save-contact in one tap", "Paid consultations", "QR code for print and events"],
    whyHeading: "A business card that books the next meeting.",
    why: [
      "A paper card gets a name and a number into someone's pocket. A Kompi Card gets them to your services, your availability and your contact details, and lets them book or message you there and then.",
      "Add your email, phone and company and visitors can save you as a contact with one tap. A message button lets prospects reach you without exposing your inbox, and paid bookings let them book a consultation at the times you choose.",
      "Put the Card's QR code on your printed cards, slides, email signature and conference badge, and give each event its own short link to see which one brought enquiries.",
    ],
    bullets: ["Save-contact (vCard) with email, phone and company", "A message button for enquiries", "Paid bookings for consultations and calls", "Downloadable guides in exchange for an email address", "A QR code for print, slides and badges"],
    uses: [
      { art: "pass", title: "Digital business card", text: "Name, role, services, credentials and links, with one-tap save-contact." },
      { art: "mic", title: "Speaking and events", text: "Put a code on your last slide so the audience can save your details and download your slides." },
      { art: "key", title: "Paid consultations", text: "Let clients book and pay for a session at times that suit you." },
      { art: "stats", title: "Lead magnets", text: "Offer a checklist or guide in exchange for an email address and grow your list." },
    ],
    steps: [
      { title: "Create your Card", text: "Add your photo, role, services and contact details. Turn on save-contact and the message button." },
      { title: "Add a booking", text: "Connect Stripe payouts and create a paid booking with your available days and notice period." },
      { title: "Make your QR code", text: "Design a code for business cards, slides and badges, with your logo and colours." },
      { title: "Follow up", text: "Read messages in your dashboard and see which events and links brought visits." },
    ],
    split: { heading: "Let prospects book while they're interested.", body: ["The best time to book a meeting is right after a good conversation. A Kompi booking shows your available times and takes payment up front, so the next step happens before the moment passes.", "Set the days you work, how much notice you need and how far ahead people can book."], art: "stats" },
    tipsTitle: "Make your Card work harder",
    tips: ["Lead with what you do and who for, in one line", "Put the booking link first", "Offer a useful free download to capture emails", "Add your QR code to your email signature", "Use one short link per event or talk"],
    faqs: [
      ["Is a Kompi Card a digital business card?", "Yes. It's a mobile page with your details, links and services, and visitors can save your contact details to their phone with one tap. Kompi doesn't sell physical cards or NFC hardware, but you can print your Card's QR code anywhere."],
      ["Can clients book and pay for a consultation?", "Yes. Create a paid booking in your Kompi store with the days and times you're available. Payments go through Stripe."],
      ["Can I hide my email address?", "Yes. Use the message button instead of listing your email. Messages arrive in your Kompi dashboard."],
      ["What does Kompi charge on bookings?", "5% on the Free plan and 0% on paid plans, plus Stripe's processing fees."],
    ],
    related: [
      { title: "Kompi Cards", text: "Everything a Card can do.", href: "/features/kompi-cards", art: "pass" },
      { title: "Email QR codes", text: "A code that opens a pre-filled email.", href: "/qr-code/email", art: "qr" },
      { title: "Hourly rate calculator", text: "Work out what to charge.", href: "/tools/hourly-rate-calculator", art: "key" },
    ],
    finale: ["Your expertise.", "One", "Card."],
  },
  {
    slug: "events-venues",
    label: "Events and venues",
    title: "QR codes and event pages for venues, festivals and conferences · Kompi",
    description: "One QR code for programmes, maps, Wi-Fi, tickets and sponsor links. Kompi helps venues and event organisers update guest information live and see which signs get scanned.",
    film: F + "events",
    hero: ["Every event.", "One", "code."],
    intro: "Put your programme, map, Wi-Fi, bar menu and sponsor offers behind one QR code. Update it live on the day, reuse it for the next event, and see which signs and screens guests actually scan.",
    points: ["Live updates on the day", "Codes you reuse every season", "Separate links for each sponsor"],
    whyHeading: "Signage that's still right when the schedule changes.",
    why: [
      "Running orders slip, rooms change and bands go on late. Printed signage can't follow, so guests end up asking staff. A QR code that points to a Kompi Card or menu can be updated in seconds, and every sign shows the change.",
      "Venues get extra value: the same dynamic codes on tables, walls and wristbands can point to this weekend's event, then next weekend's, without reprinting.",
      "Give sponsors their own short links and you can show them exactly how many guests visited their offer, which makes the next sponsorship easier to sell.",
    ],
    bullets: ["Programme, map, Wi-Fi and bar menu on one Card", "Dynamic codes on signage, badges and wristbands", "A short link per sponsor, with visit counts", "QR menus for bars and food stands", "Codes that switch to photos or next year's dates afterwards"],
    uses: [
      { art: "pass", title: "Event guide", text: "A Card with the programme, map, Wi-Fi and FAQs, updated live." },
      { art: "vinyl", title: "Venue nights", text: "One code per room or bar that points to tonight's line-up and menu." },
      { art: "chain", title: "Sponsor links", text: "Separate short links per sponsor, with visits you can report back." },
      { art: "qr", title: "Badges and wristbands", text: "Print a code once and point it at whatever guests need next." },
    ],
    steps: [
      { title: "Build the guide", text: "Create a Card with your programme, venue info and links to tickets and sponsors." },
      { title: "Make the codes", text: "Create dynamic QR codes for each sign, screen or badge type, with a clear frame label." },
      { title: "Print and test", text: "Download print-ready files, test them in venue lighting and place them at eye level." },
      { title: "Update live", text: "Edit the Card when plans change. Afterwards, point the codes at photos or the next event." },
    ],
    split: { heading: "Prove the value of every sponsor.", body: ["Give each sponsor a short link or a code on their stand, and Kompi counts every visit. After the event, share the numbers with them: visits by day, device and country.", "That's a stronger renewal conversation than “lots of people saw your logo”."], art: "stats" },
    tipsTitle: "Event signage tips",
    tips: ["Place codes where people wait: queues, bars, seating", "Make codes big enough to scan from two metres", "Write what the scan does in the frame label", "Check phone signal or Wi-Fi where codes are placed", "Keep one dynamic code per sign type to compare them"],
    faqs: [
      ["Can I update the event page during the event?", "Yes. Changes to your Card or menu go live as soon as you save, so every printed code shows the update."],
      ["Does Kompi sell tickets?", "No. Link to your ticketing provider from your Card. Kompi can take paid bookings and payments for paid links, but it isn't a ticketing system."],
      ["Can sponsors see their results?", "Kompi shows visits per short link and QR code. Share those numbers with each sponsor after the event."],
      ["Can we reuse the codes next year?", "Yes, if they're dynamic codes. Point them at the next event's page when it's ready."],
    ],
    related: [
      { title: "Events", text: "Sample Cards for nights, talks and tournaments.", href: "/customers/events", art: "vinyl" },
      { title: "Dynamic QR codes", text: "Codes you can update after printing.", href: "/qr-code/dynamic", art: "qr" },
      { title: "WhatsApp link generator", text: "Open a chat with your team in one tap.", href: "/tools/whatsapp-link-generator", art: "mic" },
    ],
    finale: ["Every event.", "One", "code."],
  },
  {
    slug: "fitness-wellness",
    label: "Fitness and wellness",
    title: "Class bookings, link in bio and QR codes for gyms, studios and coaches · Kompi",
    description: "Take paid class and session bookings from your link in bio, share timetables and guides, and put QR codes on the studio wall. Kompi for gyms, yoga and pilates studios, personal trainers and coaches.",
    film: F + "communities",
    hero: ["Book the class.", "From your", "bio."],
    intro: "Let clients book and pay for sessions straight from your link in bio. Share your timetable, sell training plans and give away a free guide for an email address, all from one Kompi Card.",
    points: ["Paid session bookings", "Downloadable training plans", "Email sign-ups with a free guide"],
    whyHeading: "Your schedule, your plans and your bookings in one link.",
    why: [
      "Clients find trainers and studios on Instagram and TikTok, then have to hunt for a booking page. A Kompi Card puts booking, your timetable, prices and socials one tap away from your profile.",
      "Sell what you already make: training plans, nutrition guides, recorded classes behind a paid link. Offer a free stretching or starter guide in exchange for an email address and build a list you own.",
      "In the studio, put a QR code on the wall or the front desk so walk-ins can book their next class before they leave.",
    ],
    bullets: ["Paid bookings with your available days and notice period", "Training plans and guides as instant downloads", "Recorded classes behind a one-time paid link", "Tips from clients who want to say thanks", "A QR code for the studio wall and front desk"],
    uses: [
      { art: "key", title: "Class and session booking", text: "Clients choose a time and pay up front, straight from your bio." },
      { art: "shop", title: "Training plans", text: "Sell PDFs and guides that are delivered the moment payment goes through." },
      { art: "mic", title: "Free starter guide", text: "Swap a useful download for an email address and grow your client list." },
      { art: "qr", title: "Studio QR codes", text: "A code on the wall or mirror that opens your timetable and booking page." },
    ],
    steps: [
      { title: "Create your Card", text: "Add your photo, specialisms, timetable link and socials." },
      { title: "Add bookings", text: "Connect Stripe payouts and create bookings for classes or one-to-ones, with your days and notice period." },
      { title: "Add products", text: "Upload a training plan to sell, and a free guide to collect email addresses." },
      { title: "Share everywhere", text: "Put the Card in your bio and its QR code in the studio and on flyers." },
    ],
    split: { heading: "Grow a list you own.", body: ["Social platforms change their rules; an email list doesn't. A free lead magnet on your Card, like a 10-minute mobility routine, turns followers into subscribers you can contact directly.", "Every sign-up lands in your Kompi subscriber list."], art: "mic" },
    tipsTitle: "Booking page tips for trainers",
    tips: ["Put your next available session at the top", "Say who each class is for", "Show prices clearly", "Offer one free download that solves a real problem", "Add your QR code to class handouts"],
    faqs: [
      ["Can clients book and pay for sessions?", "Yes. Create a paid booking with the days you work, how much notice you need and how far ahead clients can book. Payments go through Stripe."],
      ["Can I sell training plans?", "Yes. Upload a file as a digital download. Buyers get a download link as soon as payment goes through."],
      ["How much does Kompi charge?", "5% of store sales on the Free plan and 0% on paid plans, plus Stripe's processing fees."],
      ["Can I collect emails?", "Yes. Offer a free download as a lead magnet. Everyone who claims it is added to your subscriber list."],
    ],
    related: [
      { title: "Communities", text: "Sample Cards for clubs and collectives.", href: "/customers/communities", art: "key" },
      { title: "Kompi Cards", text: "Everything a Card can do.", href: "/features/kompi-cards", art: "pass" },
      { title: "Instagram bio generator", text: "Write a bio that gets the tap.", href: "/tools/instagram-bio-generator", art: "mic" },
    ],
    finale: ["Book the class.", "From your", "bio."],
  },
  {
    slug: "education",
    label: "Education",
    title: "QR codes and link pages for schools, tutors and course creators · Kompi",
    description: "Share timetables, resources and sign-up forms from one link or QR code. Kompi helps tutors, schools and course creators sell lessons and guides and update printed materials without reprinting.",
    film: F + "communities",
    hero: ["Every resource.", "One", "link."],
    intro: "Put worksheets, timetables, sign-up links and recordings behind one QR code or link. Tutors and course creators can sell lessons and guides from the same page.",
    points: ["Resources behind one code", "Paid lessons and guides", "Update handouts without reprinting"],
    whyHeading: "Resources students can actually find.",
    why: [
      "Links to resources get lost in emails, slides and printed handouts. A Kompi Card collects them in one place, and a QR code on the classroom wall, a worksheet or a slide gets students there in seconds.",
      "Because the code points to a page you control, you can add next week's resources or fix a broken link without reprinting anything.",
      "Tutors and course creators can sell from the same page: paid lessons at set times, downloadable study guides, or a recorded course behind a one-time paid link.",
    ],
    bullets: ["Links to timetables, forms, recordings and folders", "QR codes for worksheets, slides and noticeboards", "Paid lesson bookings for tutors", "Study guides as instant downloads", "Recorded courses behind a paid link"],
    uses: [
      { art: "key", title: "Course hub", text: "One Card with every link a class needs, updated as the term goes on." },
      { art: "qr", title: "Worksheet codes", text: "Print a code that opens the answers, a video walk-through or the next task." },
      { art: "pass", title: "Tutor page", text: "Subjects, prices, reviews and paid booking slots on one page." },
      { art: "shop", title: "Study guides", text: "Sell revision guides and templates as downloads." },
    ],
    steps: [
      { title: "Create a Card", text: "Add your course or subject, then links to timetables, resources and forms." },
      { title: "Make your codes", text: "Create a dynamic QR code for handouts and the classroom wall." },
      { title: "Add paid options", text: "Tutors can add paid lesson bookings and downloadable guides." },
      { title: "Keep it current", text: "Add new resources each week; printed codes keep working." },
    ],
    split: { heading: "One code for the whole term.", body: ["Print a dynamic QR code on the front of a course pack or classroom poster and point it at a Card. As the term moves on, add new links to the Card. The code on the wall stays the same.", "Check visit counts to see whether students are actually using the resources."], art: "qr" },
    tipsTitle: "Tips for classroom QR codes",
    tips: ["Use high contrast: dark code, light background", "Print codes at least 2.5 cm wide on handouts", "Label what the code opens", "Keep links to shared folders view-only", "Test on school devices and networks"],
    faqs: [
      ["Can I use Kompi for a class resources page?", "Yes. Create a Kompi Card with links to timetables, shared folders, forms and recordings, and share it as a link or QR code."],
      ["Can tutors take paid bookings?", "Yes. Create a paid booking with your available times. Payments go through Stripe."],
      ["Can I sell a recorded course?", "You can put a private link, such as an unlisted video playlist or course page, behind a one-time payment with a paid link."],
      ["Do students need an account?", "No. Cards, menus and QR codes open as normal web pages."],
    ],
    related: [
      { title: "Image to PDF", text: "Turn photos of notes into a PDF.", href: "/tools/image-to-pdf", art: "key" },
      { title: "Free QR code generator", text: "Make a static code in seconds.", href: "/free-qr-code-generator", art: "qr" },
      { title: "Communities", text: "Cards for clubs and groups.", href: "/customers/communities", art: "pass" },
    ],
    finale: ["Every resource.", "One", "link."],
  },
  {
    slug: "real-estate",
    label: "Real estate",
    title: "QR codes for property signs and digital business cards for estate agents · Kompi",
    description: "Put QR codes on for-sale boards, window cards and brochures that you can repoint when a property sells. Kompi gives estate agents branded codes, digital business cards and visit tracking.",
    film: F + "brands",
    hero: ["Every listing.", "One", "scan."],
    intro: "Put a branded QR code on boards, window cards and brochures that opens the listing, the viewing booking page or your contact card. When the property sells, point the code at the next one.",
    points: ["Reusable codes for boards", "Agent Cards with save-contact", "Scan counts per sign"],
    whyHeading: "Signs that keep selling after the sale.",
    why: [
      "A for-sale board is seen by hundreds of passers-by, but most won't type a long web address. A QR code gets them to the listing in a second, and a dynamic one can be repointed when the property sells.",
      "Each agent can have a Kompi Card with their photo, listings, contact details and save-contact button, ready for viewings, valuations and open days.",
      "Give each board, window card and brochure its own code and you'll see which placements get attention.",
    ],
    bullets: ["Dynamic codes for boards and window cards", "One code per placement to compare interest", "Agent Cards with save-contact and message button", "Links to listings, viewings and valuation forms", "Print-ready SVG and PDF files"],
    uses: [
      { art: "qr", title: "For-sale boards", text: "A code that opens the listing, then the next listing once it sells." },
      { art: "pass", title: "Agent Cards", text: "Photo, listings and one-tap save-contact for every agent." },
      { art: "camera", title: "Window displays", text: "Codes on each window card that track which properties get attention." },
      { art: "stats", title: "Open days", text: "A sign-in code that opens a viewing form or brochure download." },
    ],
    steps: [
      { title: "Create agent Cards", text: "Add each agent's photo, contact details and listings link." },
      { title: "Make board codes", text: "Create a dynamic QR code for each board or window card, with your branding." },
      { title: "Print and place", text: "Download SVG or PDF files for your sign maker and test the proofs." },
      { title: "Repoint when sold", text: "Point the code at the next listing or the agency page when a property sells." },
    ],
    split: { heading: "Know which signs get scanned.", body: ["Every dynamic code counts its scans as visits, with the device and country behind them. Compare boards, windows and brochures to see what draws the most interest.", "Use the numbers in vendor updates to show how a listing is being seen."], art: "stats" },
    tipsTitle: "QR codes on property signs",
    tips: ["Make board codes at least 15 cm wide", "Use the frame label “Scan for details”", "Choose weatherproof printing for outdoor boards", "Point codes at mobile-friendly pages", "Keep one code per placement"],
    faqs: [
      ["Can I reuse a QR code after a property sells?", "Yes, with a dynamic QR code. Change its destination in your dashboard and the sign keeps working."],
      ["How big should a QR code be on a sign?", "As a rough guide, make it about a tenth of the distance it'll be scanned from. A code read from 1.5 metres should be around 15 cm wide. Always test the printed proof."],
      ["Can each agent have their own Card?", "Yes. Each plan includes a number of Cards per workspace: 1 on Free, 3 on Starter, 10 on Pro and 50 on Business."],
      ["Do the codes work without an app?", "Yes. Most phone cameras read QR codes directly."],
    ],
    related: [
      { title: "Dynamic QR codes", text: "Codes you can repoint after printing.", href: "/qr-code/dynamic", art: "qr" },
      { title: "QR codes with logo", text: "Branded codes that still scan.", href: "/qr-code/with-logo", art: "key" },
      { title: "Professional services", text: "Cards for consultants and advisers.", href: "/solutions/industry/professional-services", art: "pass" },
    ],
    finale: ["Every listing.", "One", "scan."],
  },
  {
    slug: "beauty-salons",
    label: "Beauty and salons",
    title: "Booking link in bio and QR codes for salons, barbers and beauty pros · Kompi",
    description: "Take paid appointments from your link in bio, show your price list and portfolio, and put a QR code on the mirror. Kompi for hair salons, barbers, nail and lash artists and beauty therapists.",
    film: F + "small-business",
    hero: ["Book the chair.", "From your", "bio."],
    intro: "Turn Instagram followers into booked appointments. Show your prices and work, take paid bookings at the times you choose, and put a QR code on the mirror so clients book their next visit before they leave.",
    points: ["Paid appointments", "Prices and portfolio on one page", "Rebook with a mirror QR code"],
    whyHeading: "From inspiration to appointment in one tap.",
    why: [
      "Most beauty clients discover you through your work on Instagram or TikTok. A Kompi Card turns that moment into a booking: your best photos, your price list, your location and a booking button on one page.",
      "Paid bookings let clients choose a time and pay up front, which cuts no-shows. Set the days you work, the notice you need and how far ahead people can book.",
      "In the salon, a QR code on the mirror or reception desk lets clients rebook, leave a review or follow you before they walk out.",
    ],
    bullets: ["Paid appointments with your working days and notice period", "Price list and links to your portfolio", "Aftercare guides as downloads", "Tips from happy clients", "Mirror and desk QR codes for rebooking and reviews"],
    uses: [
      { art: "key", title: "Appointment booking", text: "Clients pick a time and pay up front, straight from your bio." },
      { art: "camera", title: "Portfolio links", text: "Link to your best work and social profiles from the top of your Card." },
      { art: "qr", title: "Mirror QR code", text: "Rebook, review or follow before leaving the chair." },
      { art: "shop", title: "Aftercare guides", text: "Sell or give away aftercare and styling guides as downloads." },
    ],
    steps: [
      { title: "Create your Card", text: "Add your photo, services, price list link and location." },
      { title: "Add bookings", text: "Connect Stripe payouts and create bookings for your main services." },
      { title: "Make your codes", text: "Design QR codes for the mirror, desk and appointment cards." },
      { title: "Share and rebook", text: "Put the Card in your bio and remind clients to scan before they leave." },
    ],
    split: { heading: "Fewer no-shows, fuller books.", body: ["When clients pay at booking, they turn up. When they can rebook from the mirror, they come back. A Kompi Card and a QR code do both without a separate booking app.", "Kompi charges 5% on the Free plan and 0% on paid plans, plus Stripe's fees."], art: "shop" },
    tipsTitle: "Tips for a booking page that converts",
    tips: ["Put your most popular service first", "Show prices clearly", "Add your location and parking info", "Keep your best three photos up to date", "Ask clients to scan the mirror code before they leave"],
    faqs: [
      ["Can clients book and pay from my Instagram bio?", "Yes. Add your Kompi Card to your bio and create paid bookings. Clients choose a time and pay through Stripe."],
      ["Can I set my working days?", "Yes. Choose which days you work, how much notice you need and how far ahead clients can book."],
      ["Can I take tips?", "Yes. Add a tip jar to your Card so clients can send a pay-what-you-want tip."],
      ["What does it cost?", "Kompi is free to start. Paid plans begin at £9.99 a month and remove Kompi's 5% store fee."],
    ],
    related: [
      { title: "Small businesses", text: "Sample Cards for studios and shops.", href: "/customers/small-business", art: "shop" },
      { title: "Kompi Cards", text: "Everything a Card can do.", href: "/features/kompi-cards", art: "pass" },
      { title: "TikTok bio generator", text: "Write a bio that sends people to your Card.", href: "/tools/tiktok-bio-generator", art: "mic" },
    ],
    finale: ["Book the chair.", "From your", "bio."],
  },
  {
    slug: "local-services",
    label: "Local services",
    title: "QR codes and a booking page for tradespeople and local services · Kompi",
    description: "A simple page for your services, reviews and quote requests, with QR codes for your van, flyers and invoices. Kompi for plumbers, electricians, cleaners, gardeners and other local services.",
    film: F + "agencies",
    hero: ["Get the job.", "From the", "van."],
    intro: "Give customers one page with your services, area, reviews and a way to get a quote. Put its QR code on your van, flyers, invoices and business cards, and see which one brings the calls.",
    points: ["Quote requests by message", "QR codes for vans and flyers", "Save-contact in one tap"],
    whyHeading: "A web page without building a website.",
    why: [
      "Plenty of local businesses run on word of mouth and a phone number. A Kompi Card adds what customers look for before they call: what you do, where you work, reviews and an easy way to get in touch.",
      "A message button lets customers ask for a quote without you giving out your email, and save-contact puts your number straight into their phone.",
      "Put the Card's QR code on your van, flyers, invoices and yard signs. Use a separate dynamic code for each to see which brings the most enquiries.",
    ],
    bullets: ["Services, service area and links to reviews", "Message button for quote requests", "Save-contact with your phone and email", "QR codes for vans, flyers and invoices", "Paid bookings for fixed-price jobs or call-outs"],
    uses: [
      { art: "qr", title: "Van and yard signs", text: "A code that opens your services and quote form, scannable from the pavement." },
      { art: "pass", title: "Your mini website", text: "Services, area, reviews and contact details on one page." },
      { art: "mic", title: "Quote requests", text: "Customers send details through the message button; you reply from your dashboard." },
      { art: "key", title: "Fixed-price bookings", text: "Let customers book and pay for set jobs like a boiler service." },
    ],
    steps: [
      { title: "Create your Card", text: "Add your services, the areas you cover, links to reviews and your contact details." },
      { title: "Turn on messages", text: "Switch on the message button so customers can request quotes." },
      { title: "Make your codes", text: "Create a code for the van, flyers and invoices, each one dynamic." },
      { title: "Track enquiries", text: "See which code or link brings the most visits and messages." },
    ],
    split: { heading: "Know which flyer paid for itself.", body: ["Give each flyer drop, advert and vehicle its own dynamic QR code or short link. Kompi counts the visits from each, so you can stop spending on what doesn't work.", "Your Card counts messages too, so you can see enquiries, not just visits."], art: "stats" },
    tipsTitle: "QR code tips for vans and flyers",
    tips: ["Make van codes at least 20 cm wide", "Put the code near your phone number", "Use a frame label like “Scan for a quote”", "Use a different code for each flyer drop", "Point codes at your Card, not a PDF"],
    faqs: [
      ["Do I need a website to use Kompi?", "No. A Kompi Card works as a simple one-page website with your services, contact details and links."],
      ["Can customers request a quote?", "Yes. Turn on the message button and customers can send you a message from your Card. Messages arrive in your Kompi dashboard."],
      ["Can I take payments?", "Yes. Create paid bookings for fixed-price jobs or call-outs. Payments go through Stripe."],
      ["How do I put a QR code on my van?", "Create a dynamic QR code in Kompi, download it as SVG or PDF, and give it to your sign writer. Test the finished sign from the pavement."],
    ],
    related: [
      { title: "Small businesses", text: "Sample Cards for local businesses.", href: "/customers/small-business", art: "shop" },
      { title: "WhatsApp link generator", text: "A link that opens a chat with you.", href: "/tools/whatsapp-link-generator", art: "mic" },
      { title: "Barcode generator", text: "Make barcodes for stock and labels.", href: "/tools/barcode-generator", art: "key" },
    ],
    finale: ["Get the job.", "From the", "van."],
  },
];

export const industrySlugs = INDUSTRIES.map(i => i.slug);
/** Industry pages that moved to the customer pages. */
export const industryRedirects: Record<string, string> = { creators: "/customers/creators", agencies: "/customers/agencies" };

export function industryPage(slug: string): MarketingPageData | null {
  const i = INDUSTRIES.find(x => x.slug === slug);
  if (!i) return null;
  const path = `/solutions/industry/${i.slug}`;
  return {
    path,
    title: i.title,
    description: i.description,
    crumbs: [{ name: "Kompi", href: "/" }, { name: "Use cases", href: "/customers" }, { name: i.label, href: path }],
    updated: "2026-12-20",
    hero: { kicker: `Kompi for ${i.label.toLowerCase()}`, title: i.hero, intro: i.intro, primary: { label: "Start free", href: `${APP}/signup` }, secondary: { label: "See how it works", href: "#how-it-works" }, film: i.film, points: i.points },
    sections: [
      { type: "prose", kicker: `Why ${i.label.toLowerCase()} use Kompi`, heading: i.whyHeading, body: i.why, bullets: i.bullets },
      { type: "features", kicker: "Use cases", heading: `How ${i.label.toLowerCase()} use Kompi.`, tone: "fog", items: i.uses },
      { type: "steps", id: "how-it-works", kicker: "Get set up", heading: "Up and running in an afternoon.", steps: i.steps },
      { type: "split", kicker: "In practice", heading: i.split.heading, body: i.split.body, bullets: i.split.bullets, art: i.split.art, tone: "dark" },
      { type: "prose", kicker: "Good practice", heading: i.tipsTitle, body: [`These habits help ${i.label.toLowerCase()} get more from every code and link. They apply whichever plan you're on.`], bullets: i.tips },
      { type: "plans", heading: "Start free. Upgrade when you grow.", intro: "Every plan includes Cards, the store, QR codes, short links and analytics. Limits apply per workspace." },
      { type: "faq", heading: `${i.label} FAQs`, items: [...i.faqs, ...SHARED_FAQS] },
      { type: "related", heading: "Keep exploring", links: i.related },
    ],
    finale: { line1: i.finale[0], line2: i.finale[1], word: i.finale[2] },
  };
}
