"""Long-form guide sections, visit-based sample reports and extra FAQs for the
customer pages. build.py merges these into pages.py's content.

Reports show visits per channel only: Kompi counts visits through each short
link and dynamic QR code; it does not track button clicks inside a Card by source.
"""

PRICING = '<a href="https://kompi.app/pricing">Compare plans</a>'

GUIDES = {
    "creators": {
        "report": {
            "week": {"rows": [["Story", 840], ["Gig poster", 590], ["Partner", 360]], "insight": "The Story link brought the most visits this week, with the gig poster close behind."},
            "month": {"rows": [["Partner", 2940], ["Story", 2430], ["Gig poster", 1820]], "insight": "Over 30 days, the radio partner's newsletter sent the most visitors to the Card."},
        },
        "guide": {
            "kicker": "Guide",
            "heading": "How to build a creator link in bio that sells.",
            "body": [
                "Your bio link is the busiest page you own. Every post, Story and gig poster points to it, so it should do more than list links. A creator Card leads with your newest work, then gives fans clear ways to support you: buy a preset pack, book a lesson, tip, or join your email list for the next drop.",
                "Start with one goal for this month, like launching a track or filling lesson slots, and put it at the top. Keep three to five links below it, switch off what you're not promoting, and use a profile photo people recognise from your socials.",
                "Then give every channel its own link. A short link in your Story, a dynamic QR code on the poster and a tagged link for a partner's newsletter all lead to the same Card, but Kompi reports their visits separately. After a week you'll know which ones are worth doing again.",
            ],
            "bullets": [
                "Sell digital downloads such as presets, sample packs, LUTs and guides",
                "Take paid bookings for lessons, sessions and consultations",
                "Accept pay-what-you-want tips from fans",
                "Give away a free download in exchange for an email address",
                "Put a private link (a community, course or video) behind a one-time payment",
            ],
            "aside": ["Lead with your latest release or offer", "Keep link titles short and specific", "Use one short link per channel", "Print a dynamic QR code for gigs and merch", "Check visits weekly and repeat what works"],
        },
        "faq": [
            ("How much does Kompi take from my sales?", "Kompi charges a 5% platform fee on the Free plan and 0% on paid plans. Stripe's processing fees apply separately."),
            ("Can I link to my music, videos and portfolio?", "Yes. Add links to your streaming profiles, video channels and portfolio. Cards link out to the platforms you already use."),
        ],
    },
    "small-business": {
        "report": {
            "week": {"rows": [["Window poster", 620], ["Instagram", 540], ["Newsletter", 310]], "insight": "The window poster brought the most visits to the booking page this week."},
            "month": {"rows": [["Instagram", 2380], ["Newsletter", 1960], ["Window poster", 1710]], "insight": "Over 30 days, Instagram led on visits, with the local newsletter close behind."},
        },
        "guide": {
            "kicker": "Guide",
            "heading": "A one-page website for your small business.",
            "body": [
                "Plenty of small businesses don't need a full website. They need one page that answers the questions customers ask before they visit or book: what you offer, when you're open, where you are and how to book.",
                "A Kompi Card does that job. Add your services, opening hours, address and social links, then take paid bookings for classes or appointments and sell downloads like guides or gift vouchers in PDF form. Customers can save your contact details in one tap or send you a message.",
                "Put the Card's QR code on your window, counter, flyers and receipts. Use a dynamic code so you can change the offer behind it without reprinting, and give each placement its own code to see which ones get scanned.",
            ],
            "bullets": [
                "Opening hours, address and directions on one page",
                "Paid bookings with your working days and notice period",
                "Downloads such as guides, templates or class notes",
                "A message button for enquiries and quotes",
                "QR menus for cafés and restaurants",
            ],
            "aside": ["Put your booking link first", "Show prices or a price guide", "Use a QR code on the window and counter", "Change offers behind the same printed code", "Check which flyers and posters get scanned"],
        },
        "faq": [
            ("Can customers book a class or appointment?", "Yes. Create paid bookings with the days you're open, how much notice you need and how far ahead people can book. Payments go through Stripe."),
            ("Can I run more than one location?", "Yes. Give each location its own Card and QR codes, or keep each one in a separate workspace with its own plan and reports."),
        ],
    },
    "brands": {
        "report": {
            "week": {"rows": [["Creator", 1840], ["Billboard", 1220], ["Stockist", 690]], "insight": "The creator's Story link brought the most visits this week; the billboard code came second."},
            "month": {"rows": [["Creator", 6920], ["Stockist", 4150], ["Billboard", 3880]], "insight": "Over 30 days, creator links led on visits, and the stockist's newsletter overtook the billboard."},
        },
        "guide": {
            "kicker": "Guide",
            "heading": "How to track a launch across every channel.",
            "body": [
                "A launch rarely lives in one place. It's on a billboard, in creators' Stories, in a stockist's newsletter and on your own socials. If every channel uses the same link, every visit looks the same and you can't tell what worked.",
                "Give each placement its own Kompi short link or dynamic QR code, all pointing to the same launch page. Add UTM tags with the UTM builder so your web analytics sees the same campaign names. Kompi then shows visits for each link side by side, with referrers, countries and devices.",
                "Dynamic codes keep print useful for longer: point the billboard at the launch page this month and the sale page next month without a reprint. Use a Kompi Card as the launch hub, with a free download or launch list to capture emails before the product goes live.",
            ],
            "bullets": [
                "A separate short link for every creator and placement",
                "Dynamic QR codes for billboards, packaging and displays",
                "UTM tags that match your analytics",
                "A launch list built with a free download",
                "Separate workspaces for each brand",
            ],
            "aside": ["Name links after the channel", "Brief every creator with their own link", "Use SVG or PDF for print", "Point print codes at a mobile page", "Review results weekly during the launch"],
        },
        "faq": [
            ("Can creators see their own results?", "Kompi shows the results in your workspace. Share each creator's visit numbers with them from your report."),
            ("Do plans include team seats?", "Not at the moment. Current plans are for an individual account. Use separate workspaces to keep brands apart."),
        ],
    },
    "agencies": {
        "report": {
            "week": {"rows": [["Print", 780], ["Social", 640], ["Partner", 290]], "insight": "Print brought the most visits this week, followed by social."},
            "month": {"rows": [["Social", 2860], ["Print", 2410], ["Partner", 1320]], "insight": "Over 30 days, social led on visits, with print a strong second."},
        },
        "guide": {
            "kicker": "Guide",
            "heading": "Running client links, codes and Cards with Kompi.",
            "body": [
                "Agencies juggle dozens of links and codes for different clients, and every one has to keep working after the campaign ends. Kompi keeps each client in a separate workspace with its own Cards, QR codes, short links, analytics, plan and billing, so nothing gets mixed up.",
                "For each campaign, create a short link per placement with a readable name, and a dynamic QR code for anything printed. Hand the client codes that keep working: when the campaign changes, change the destination instead of reprinting.",
                "At the end of the month, pull visits for each link by referrer, country, device and campaign tag over 7, 30 or 90 days. Readable link names make the report easy for clients to follow.",
            ],
            "bullets": [
                "One workspace per client, each with its own plan",
                "Readable short links per placement",
                "Dynamic QR codes that outlive the campaign",
                "Visit reports by referrer, country, device and campaign",
                "Client Cards that can sell, book and capture emails",
            ],
            "aside": ["Agree link names with the client up front", "Use UTM tags consistently", "Keep codes active as long as prints are out", "Pause links instead of deleting them", "Note that plans don't include team seats or custom domains"],
        },
        "faq": [
            ("Can my team share one account?", "Current plans are for an individual account and don't include team seats. Many agencies run client workspaces from one studio account."),
            ("Can I use my client's domain for short links?", "Not at the moment. Custom domains aren't included in current plans; short links use Kompi's domain."),
        ],
    },
    "communities": {
        "report": {
            "week": {"rows": [["WhatsApp", 410], ["Flyer", 260], ["Newsletter", 180]], "insight": "The WhatsApp group brought the most visits to the open day page this week."},
            "month": {"rows": [["Newsletter", 1240], ["WhatsApp", 1130], ["Flyer", 820]], "insight": "Over 30 days, the local newsletter overtook the group chat on visits."},
        },
        "guide": {
            "kicker": "Guide",
            "heading": "One link for everything your members need.",
            "body": [
                "Clubs, collectives and groups share information everywhere: group chats, noticeboards, newsletters and socials. It gets out of date fast. A Kompi Card gives members one page that's always current, with the next meetup, the group chat, the handbook and a way to support the club.",
                "Link straight to your WhatsApp, Discord or forum, and use paid bookings for sessions with a small fee. Offer the members' handbook as a free download to collect email addresses, and add a tip jar for people who want to chip in.",
                "Put a dynamic QR code on flyers and noticeboards so they stay useful all season. Give the group chat, the flyer and the local newsletter separate links to see where new members come from.",
            ],
            "bullets": [
                "Next meetup, location and what to bring",
                "Links to your group chat and socials",
                "Paid sessions with a small fee",
                "A members' handbook in exchange for an email address",
                "Tips to support the club",
            ],
            "aside": ["Keep the next event at the top", "Use a short link in group chats", "Put dynamic codes on noticeboards", "Thank supporters in your updates", "Review where new members came from"],
        },
        "faq": [
            ("Can several organisers manage the Card?", "Current plans are for an individual account and don't include team seats, so one organiser manages the Card and its links."),
            ("Can we take payment for sessions?", "Yes. Create paid bookings with a small fee per session. Payments go through Stripe."),
        ],
    },
    "events": {
        "report": {
            "week": {"rows": [["Story", 1320], ["Poster", 870], ["Venue list", 410]], "insight": "Stories brought the most visits this week; street posters came second."},
            "month": {"rows": [["Story", 4210], ["Venue list", 2380], ["Poster", 2140]], "insight": "Over 30 days, Stories led on visits and the venue's mailing list overtook the posters."},
        },
        "guide": {
            "kicker": "Guide",
            "heading": "One QR code for the whole event.",
            "body": [
                "Guests at an event want the same few things: the programme, the map, the Wi-Fi, the bar menu and how to get tickets for next time. Put them all on one Kompi Card and print its QR code on signage, badges, wristbands and tables.",
                "Because the code points to a page you control, you can update times, rooms and line-ups on the day and every sign shows the change. After the event, point the same codes at photos, a feedback form or next year's dates.",
                "Give sponsors and partners their own short links so you can report how many guests visited their offer. Link to your ticketing provider from the Card; Kompi is the page guests land on, not the ticketing system.",
            ],
            "bullets": [
                "Programme, map, Wi-Fi and FAQs on one Card",
                "Dynamic codes for signs, badges and wristbands",
                "A separate link for every sponsor",
                "QR menus for bars and food stands",
                "Links to your ticketing provider",
            ],
            "aside": ["Place codes where people wait", "Print codes big enough to scan from a distance", "Label what each code opens", "Test codes in event lighting", "Repoint codes after the event"],
        },
        "faq": [
            ("Can each stage or room have its own code?", "Yes. Create a dynamic QR code for each stage, room or bar, each pointing to the right page, and compare their scans."),
            ("Do guests need an app?", "No. Most phone cameras scan QR codes directly, and Cards open as normal web pages."),
        ],
    },
    "customers": {
        "report": {
            "week": {"rows": [["Story", 840], ["Gig poster", 590], ["Partner", 360]], "insight": "The Story link brought the most visits this week, with the poster close behind."},
            "month": {"rows": [["Partner", 2940], ["Story", 2430], ["Gig poster", 1820]], "insight": "Over 30 days, the partner's newsletter sent the most visitors."},
        },
        "guide": {
            "kicker": "Use cases",
            "heading": "What people build with Kompi.",
            "body": [
                "Kompi brings a link in bio page, a store, branded QR codes, short links and analytics into one workspace. The same tools fit very different jobs.",
                "Creators sell presets, packs and lessons from their bio. Shops and studios put bookings and opening hours behind one QR code on the window. Brands give every channel its own link and see which one drove the visits. Agencies keep each client's links and codes in a separate workspace. Communities keep the next meetup and the group chat in one place, and events update the programme on the day without reprinting.",
                "We also have pages for specific industries, including <a href=\"https://kompi.app/solutions/industry/hospitality\">hospitality</a>, <a href=\"https://kompi.app/solutions/industry/retail-ecommerce\">retail</a>, <a href=\"https://kompi.app/solutions/industry/fitness-wellness\">fitness</a>, <a href=\"https://kompi.app/solutions/industry/beauty-salons\">beauty</a>, <a href=\"https://kompi.app/solutions/industry/real-estate\">real estate</a>, <a href=\"https://kompi.app/solutions/industry/education\">education</a>, <a href=\"https://kompi.app/solutions/industry/professional-services\">professional services</a>, <a href=\"https://kompi.app/solutions/industry/events-venues\">venues</a> and <a href=\"https://kompi.app/solutions/industry/local-services\">local services</a>.",
            ],
            "bullets": [
                "A link in bio Card with a built-in store",
                "Branded QR codes you can update after printing",
                "Readable short links with visit analytics",
                "Paid bookings, downloads, paid links and tips",
                "Email capture with free downloads",
            ],
            "aside": ["Start with one Card", "Add one product to sell", "Make a QR code for print", "Use a short link per channel", "Check what works each week"],
        },
        "faq": [],
    },
}
