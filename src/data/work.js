// Client case studies, taken from the Redesign 2026 Figma file.
// Image `key`s map to files in src/assets/images (see src/data/images.js).

export const caseStudies = [
  {
    slug: "a-message-for-her",
    name: "A Message For Her",
    status: "Ongoing",
    chips: ["Podcast production", "Social media"],
    filters: ["social"],
    cardDesc:
      "Full production for a podcast about womanhood, faith and becoming: recording, editing, four social channels and the website.",
    cardImage: { key: "amfhCard", label: "A Message For Her, episode or channel visual" },
    category: "Podcast and media",
    intro:
      "A podcast for women navigating growth, identity, faith and becoming. We produce every episode and run every channel it lives on.",
    meta: [
      ["Client", "A Message For Her"],
      ["Industry", "Podcast and media"],
      ["Services", "Production, social media, website"],
      ["Status", "Ongoing, new episodes every other Sunday"],
      ["Links", [["youtube.com/@a_message_for_her", "https://www.youtube.com/@a_message_for_her"]]],
    ],
    heroImage: { key: "amfhYoutube", label: "A Message For Her, channel art or recording session" },
    brief:
      "A new podcast needed to show up every other Sunday, look and sound consistent across four platforms, and grow an audience, without the host having to handle production herself.",
    did: [
      ["Production", "We record, edit and master each episode, then cut short clips from the strongest moments."],
      ["Channels", "We publish and manage YouTube, Spotify, TikTok and Instagram on a fortnightly schedule."],
      ["Website", "We designed and built a soft, story-led site with episodes, clips and a collaboration enquiry form. Launching soon."],
    ],
    gallery: [
      { key: "amfhChannel", label: "YouTube channel page" },
      { key: "amfhClips", label: "Short-form clip frames" },
      { key: "amfhHome", label: "Website homepage" },
      { key: "amfhEpisodesPage", label: "Website episodes page" },
    ],
    results: [
      ["33", "YouTube subscribers"],
      ["5", "Episodes produced and published"],
      ["4", "Platforms managed: YouTube, Spotify, TikTok, Instagram"],
    ],
    quote:
      "“I was super impressed with how the whole podcast was coordinated and delivered, from production to content management and distribution.”",
    quoteBy: "Gina, Host, A Message For Her",
    next: "as5-group",
  },
  {
    slug: "as5-group",
    name: "AS5 Group",
    status: "Ongoing",
    chips: ["Website", "Social media"],
    filters: ["websites", "social"],
    cardDesc:
      "Website and Instagram for an Abuja real estate developer, built around their projects and how they deliver them.",
    cardImage: { key: "as5Card", label: "as5group.com, project page screenshot" },
    category: "Real estate · Abuja",
    intro:
      "AS5 Group plans, develops and builds residential, lifestyle and institutional projects in Abuja. We built their website and run their Instagram.",
    meta: [
      ["Client", "AS5 Group"],
      ["Industry", "Real estate development and construction"],
      ["Location", "Mabushi, Abuja"],
      ["Services", "Website, Instagram management"],
      ["Links", [["as5group.com", "https://as5group.com"], ["@as5_group", "https://www.instagram.com/as5_group"]]],
    ],
    heroImage: { key: "as5Hero", label: "as5group.com homepage, Three of Us estate render" },
    brief:
      "AS5 needed a site that proves delivery instead of just promising it: real projects, clear status, and an easy way for serious enquiries to reach the team.",
    did: [
      ["Project-led website", "A portfolio where every project carries its status (In progress, Completed, Awarded) and its own page, including Three of Us, Soho Boulevard and their Federal Ministry contracts."],
      ["WhatsApp-first contact", "Consultation and enquiry routes on every page go straight to WhatsApp, phone or email."],
      ["Instagram", "We design and post branded content for @as5_group, so the feed matches the website."],
    ],
    gallery: [
      { key: "as5Project", label: "Project page: Three of Us" },
      { key: "as5Portfolio", label: "Portfolio grid with status labels" },
      { key: "as5Services", label: "AS5 services page" },
      { key: "as5Instagram", label: "AS5 Instagram grid (@as5_group)" },
    ],
    results: [
      ["4.2×", "Instagram audience growth since we took over"],
      ["147", "Instagram followers, up from 35"],
      ["4", "Projects documented with their own pages"],
    ],
    quote: "“I love the website. It feels contemporary and premium, and it tells our story perfectly.”",
    quoteBy: "Engr Abuba Sahabi, CEO, AS5 Group",
    next: "sabali-limited",
  },
  {
    slug: "sabali-limited",
    name: "Sabali Limited",
    status: "Live",
    chips: ["Website", "Rebuild"],
    filters: ["websites"],
    cardDesc:
      "Rebuilt an export company site from a no-code tool into hand-written code the client fully owns.",
    cardImage: { key: "sabCard", label: "sabalilimited.com, commodities page screenshot" },
    category: "Export and commodities",
    intro:
      "Sabali is a Nigerian export trading company supplying ginger, turmeric, hibiscus, sesame and more to international buyers. We rebuilt their website from the ground up.",
    meta: [
      ["Client", "Sabali Limited"],
      ["Industry", "Export trading and commodity supply"],
      ["Location", "Nigeria"],
      ["Services", "Website rebuild, deployment, forms"],
      ["Links", [["sabalilimited.com", "https://sabalilimited.com"]]],
    ],
    heroImage: { key: "sabHome", label: "sabalilimited.com homepage" },
    brief:
      "Sabali’s site lived on Base44, a no-code platform. It worked, but the company did not own its code and was tied to the platform. They needed the same site, rebuilt properly and fully theirs.",
    did: [
      ["Hand-coded rebuild", "Rebuilt in clean HTML, CSS and JavaScript on a multi-page Vite setup, keeping the design the client already approved."],
      ["Their domain, their hosting", "Deployed on Vercel with the client’s own domain and clean page URLs."],
      ["Working forms", "Contact, partner and newsletter forms now go straight to the client’s inbox."],
    ],
    gallery: [
      { key: "sabCommodities", label: "Commodities page" },
      { key: "sabPartner", label: "Partner With Us page" },
      { key: "sabMobile", label: "Mobile view" },
      { key: "sabBefore", label: "Before: Base44 version" },
    ],
    results: [
      ["100", "Lighthouse accessibility score"],
      ["100", "Lighthouse best-practices score"],
      ["100%", "Code owned by the client, no platform lock-in"],
    ],
    quote:
      "“The website is perfect. It represents Sabali exactly, and the move to hard code did not miss a single detail.”",
    quoteBy: "Abdullahi Junaid, CEO, Sabali Limited",
    next: "goju-studio-operations",
  },
  // AI automation. Built from Goju's own n8n workflows (github.com/1pandagegs/n8n-backups).
  // No client names or results: these are in-house builds and clearly labelled demos.
  {
    slug: "goju-studio-operations",
    name: "Goju studio operations",
    status: "In-house",
    chips: ["AI automation", "n8n"],
    filters: ["automation"],
    cardDesc:
      "Five n8n workflows we built for our own studio admin: scoring leads, sorting email, vetting Upwork jobs, turning meetings into tasks and reading invoices.",
    cardImage: { key: "aiOpsCard", label: "Invoice reader workflow in n8n" },
    category: "AI automation · Built for Goju",
    intro:
      "Before we sell automation, we use it. These are the workflows we built for our own studio admin. Each one is a plain n8n flow with one AI step that does the reading, and a table that keeps the result.",
    meta: [
      ["Client", "Goju Design, our own studio"],
      ["Built with", "n8n, Groq AI models, Gmail, n8n data tables"],
      ["Workflows", "5"],
      ["Where it runs", "Our own n8n workspace"],
    ],
    heroImage: { key: "aiOpsHero", label: "Lead qualifier workflow in n8n" },
    briefTitle: "What we needed.",
    brief:
      "A small studio loses hours to admin: reading every enquiry, sorting email, checking job posts, writing up meetings and typing out invoices. We wanted AI to do the first pass on each one, and a person to make the call.",
    did: [
      ["Lead qualifier", "Enquiries come in through a form. AI scores each one from 0 to 100, tags it hot, warm or cold, names the service and suggests the next step, then saves it to a leads table."],
      ["Inbox sorter", "Checks Gmail on a 15 minute schedule, skips email it has already sorted and labels the rest: Client work, Money, Job leads, Newsletters, Notifications or Personal."],
      ["Upwork job finder", "Paste in a job post. It scores the fit against our skills, lists red flags such as requests to chat off Upwork, says apply, maybe or skip, and drafts a proposal opener."],
      ["Meeting notes to tasks", "Paste in meeting notes. It pulls out each action item with an owner, a priority and a due date, working out words like Friday from the meeting date."],
      ["Invoice reader", "Upload a PDF invoice. It reads the vendor, number, dates, currency and totals into an invoices table, and marks anything missing as Not found instead of guessing."],
    ],
    gallery: [
      { key: "aiOpsInbox", label: "Inbox sorter workflow" },
      { key: "aiOpsUpwork", label: "Upwork job finder workflow" },
      { key: "aiOpsMeeting", label: "Meeting notes to tasks workflow" },
      { key: "aiOpsRules", label: "How the lead qualifier scores a lead" },
    ],
    resultsLabel: "In numbers",
    resultsTitle: "What it covers.",
    results: [
      ["5", "Admin jobs handed to AI workflows"],
      ["0 to 100", "Lead score, with a hot, warm or cold tier"],
      ["6", "Inbox labels applied automatically"],
    ],
    next: "goju-ai-assistants",
  },
  {
    slug: "goju-ai-assistants",
    name: "AI assistants for chat and voice",
    status: "Live and demo builds",
    chips: ["AI agents", "Voice", "WhatsApp"],
    filters: ["automation"],
    cardDesc:
      "Our own voice and chat agent on gojudesign.com, plus two demo builds: a WhatsApp order assistant and a website help desk chatbot.",
    cardImage: { key: "aiChatCard", label: "WhatsApp order assistant workflow in n8n" },
    category: "AI agents · Website and WhatsApp",
    intro:
      "Assistants that answer customers the way a good attendant would. One is live on this site: tap the support button and choose AI chat. The other two are demo builds that show the same approach on WhatsApp and on a help desk.",
    meta: [
      ["Client", "Goju Design, plus two demo businesses"],
      ["Built with", "ElevenLabs, n8n, Groq AI models, WhatsApp Business"],
      ["Channels", "Website voice and chat, WhatsApp"],
      ["Status", "Goju agent live, the others are demos"],
    ],
    heroImage: { key: "aiChatHero", label: "Support tray on gojudesign.com with WhatsApp and AI chat" },
    briefTitle: "What it had to do.",
    brief:
      "Customers ask the same questions at all hours, in the places they already use. An assistant has to answer fast, stay inside what the business really offers, and hand over to a person when it cannot help.",
    did: [
      ["Goju voice and chat agent", "Our own agent, built on ElevenLabs. Open the support button on any page, choose AI chat, and talk or type with Goju. WhatsApp to the team sits right beside it."],
      ["WhatsApp order assistant", "A demo for a made-up Abuja food kitchen. It takes the order in chat, reads it back with each line price, the delivery fee and the total, and saves it once the customer replies YES."],
      ["Docs support chatbot", "A demo website chat for a real estate agency. It answers only from the agency's help docs, and offers a person on WhatsApp when the answer is not there."],
    ],
    gallery: [
      { key: "aiChatWhatsapp", label: "WhatsApp order assistant workflow" },
      { key: "aiChatDocs", label: "Docs support chatbot workflow" },
      { key: "aiChatRules", label: "Rules the assistants follow" },
      { key: "aiChatMobile", label: "Support tray on a phone" },
    ],
    resultsLabel: "In numbers",
    resultsTitle: "What it covers.",
    results: [
      ["3", "Assistants built: one live, two demos"],
      ["24/7", "Goju's own agent answers on gojudesign.com"],
      ["2", "Channels: the website and WhatsApp"],
    ],
    next: "goju-content-studio",
  },
  {
    slug: "goju-content-studio",
    name: "AI content studio",
    status: "In-house",
    chips: ["AI automation", "Content"],
    filters: ["automation", "social"],
    cardDesc:
      "Four n8n workflows that turn a short brief into a week of branded posts, posts for every channel, a video ad concept or a 3D model.",
    cardImage: { key: "aiStudioCard", label: "Brand content studio workflow in n8n" },
    category: "AI automation · Content and creative",
    intro:
      "Content work starts with a blank page. These workflows turn a short brief into a first draft our team can shape: in the brand's voice and colours, and with nothing made up.",
    meta: [
      ["Client", "Goju Design, our own studio"],
      ["Built with", "n8n, Groq AI models, Pollinations, Meshy"],
      ["Workflows", "4"],
      ["Output", "Posts, captions, ad concepts, 3D models"],
    ],
    heroImage: { key: "aiStudioHero", label: "Brand content studio workflow in n8n" },
    briefTitle: "What we needed.",
    brief:
      "We wanted a brief to come back as a usable first draft, so our designers spend their time on the craft, not the blank page.",
    did: [
      ["Brand content studio", "Fill in a brand brief with its voice, colours and this week's goal. AI plans five posts, Monday to Friday, picks a platform and format for each, and draws a post card in the brand colours."],
      ["Content repurposer", "Paste in one long piece and get a LinkedIn post, an X thread, an Instagram caption, a WhatsApp broadcast and hashtags, using only facts from the source."],
      ["AI ad studio", "A product brief becomes a 5 to 15 second vertical ad concept, with a headline, hook, voiceover script, caption and call to action, plus a generated ad image."],
      ["Image to 3D", "Upload a picture and the workflow sends it to Meshy, checks every 20 seconds until the model is ready, then saves the download links."],
    ],
    gallery: [
      { key: "aiStudioRepurposer", label: "Content repurposer workflow" },
      { key: "aiStudioAds", label: "AI ad studio workflow" },
      { key: "aiStudio3d", label: "Image to 3D workflow" },
      { key: "aiStudioRules", label: "Rules the content repurposer follows" },
    ],
    resultsLabel: "In numbers",
    resultsTitle: "What it covers.",
    results: [
      ["4", "Content workflows"],
      ["5", "Posts planned from each brand brief"],
      ["4", "Channels from one source: LinkedIn, X, Instagram, WhatsApp"],
    ],
    next: "a-message-for-her",
  },
];

export const getCaseStudy = (slug) => caseStudies.find((c) => c.slug === slug);
