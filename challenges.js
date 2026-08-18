/* ==========================================================================
   challenges.js
   Static challenge library + validation rule engine.
   Each challenge: id, title, description, technology, difficulty, xp,
   estimatedTime, instructions{description, requirements[], expected, hints[]},
   starterCode{html, css, js}, validationRules[]

   validationRules are declarative checks run against the code the user
   submits. Each rule has a `type`, a `target` (which language buffer to
   inspect), a human readable `message`, and rule-specific fields.
   Supported types:
     - "contains"   : target code must contain a substring/regex
     - "notContains": target code must NOT contain a substring
     - "count"      : target code must contain a pattern at least N times
     - "domQuery"   : rendered DOM (from the live preview) must match a
                      CSS selector (optionally a minimum count)
     - "domStyle"   : an element matching a selector must have a computed
                      style property equal to / matching a value
   ========================================================================== */

const CHALLENGES = [

  /* ---------------------------- HTML (10) ---------------------------- */
  {
    id: "html-01", title: "Semantic Page Skeleton", technology: "HTML", difficulty: "Easy",
    xp: 50, estimatedTime: "10 min",
    description: "Build the semantic skeleton of a blog article page.",
    instructions: {
      description: "Structure a page using proper semantic HTML5 landmarks instead of generic divs.",
      requirements: [
        "Include a <header> element",
        "Include a <main> element",
        "Include a <footer> element",
        "Include a <nav> element inside the header"
      ],
      expected: "The preview should render four labeled landmark regions stacked vertically.",
      hints: ["Semantic tags describe meaning, not appearance.", "<nav> usually lives inside <header>."]
    },
    starterCode: {
      html: `<!-- Build your semantic skeleton here -->\n<div>\n  <div>My Site</div>\n</div>\n`,
      css: `body {\n  font-family: sans-serif;\n  padding: 24px;\n}\nheader, main, footer {\n  display: block;\n  padding: 16px;\n  margin-bottom: 12px;\n  border: 1px dashed #999;\n}\n`,
      js: ``
    },
    validationRules: [
      { type: "domQuery", target: "html", selector: "header", message: "Add a <header> element." },
      { type: "domQuery", target: "html", selector: "main", message: "Add a <main> element." },
      { type: "domQuery", target: "html", selector: "footer", message: "Add a <footer> element." },
      { type: "domQuery", target: "html", selector: "header nav", message: "Nest a <nav> inside the <header>." }
    ]
  },
  {
    id: "html-02", title: "Accessible Image", technology: "HTML", difficulty: "Easy",
    xp: 50, estimatedTime: "8 min",
    description: "Add an image with correct accessibility attributes.",
    instructions: {
      description: "Insert an <img> tag that describes itself to assistive technology.",
      requirements: ["Add an <img> element", "Give it a non-empty alt attribute", "Give it explicit width and height attributes"],
      expected: "An image placeholder renders with descriptive alt text.",
      hints: ["Screen readers rely on the alt attribute.", "Explicit dimensions prevent layout shift."]
    },
    starterCode: {
      html: `<img src="https://picsum.photos/200" />\n`,
      css: `img { border-radius: 8px; }`,
      js: ``
    },
    validationRules: [
      { type: "domQuery", target: "html", selector: "img[alt]", message: "Add an alt attribute to the image." },
      { type: "contains", target: "html", pattern: /alt=["'][^"']+["']/, message: "The alt attribute must not be empty." },
      { type: "domQuery", target: "html", selector: "img[width][height]", message: "Add explicit width and height attributes." }
    ]
  },
  {
    id: "html-03", title: "Accessible Login Form", technology: "HTML", difficulty: "Medium",
    xp: 100, estimatedTime: "20 min",
    description: "Build a login form with proper label associations.",
    instructions: {
      description: "Create a form with email and password fields correctly linked to their labels.",
      requirements: [
        "Include a <form> element",
        "Include a <label> with a 'for' attribute matching an <input id>",
        "Include an input of type 'email'",
        "Include an input of type 'password'",
        "Include a submit <button>"
      ],
      expected: "A labeled login form renders with two fields and a submit button.",
      hints: ["Clicking a label should focus its input.", "type=\"submit\" isn't required if the button is inside a <form>."]
    },
    starterCode: {
      html: `<form>\n  <!-- add labeled fields -->\n</form>\n`,
      css: `form { display: grid; gap: 12px; max-width: 280px; font-family: sans-serif; }\ninput { padding: 8px; }\n`,
      js: ``
    },
    validationRules: [
      { type: "domQuery", target: "html", selector: "form", message: "Wrap the fields in a <form> element." },
      { type: "domQuery", target: "html", selector: "input[type='email']", message: "Add an email input." },
      { type: "domQuery", target: "html", selector: "input[type='password']", message: "Add a password input." },
      { type: "domQuery", target: "html", selector: "label[for]", message: "Add a <label> linked with a 'for' attribute." },
      { type: "domQuery", target: "html", selector: "form button", message: "Add a submit button inside the form." }
    ]
  },
  {
    id: "html-04", title: "Data Table", technology: "HTML", difficulty: "Medium",
    xp: 100, estimatedTime: "18 min",
    description: "Build a data table with a proper header row.",
    instructions: {
      description: "Show tabular pricing data using semantic table markup.",
      requirements: ["Use a <table> element", "Use <thead> with <th> header cells", "Use <tbody> with at least two <tr> rows"],
      expected: "A three-column pricing table renders with a distinct header row.",
      hints: ["<th> cells belong inside <thead>.", "Screen readers announce table headers automatically."]
    },
    starterCode: {
      html: `<table>\n  <!-- build thead + tbody -->\n</table>\n`,
      css: `table { border-collapse: collapse; width: 100%; }\nth, td { border: 1px solid #ccc; padding: 8px; text-align: left; }\nthead { background: #eee; }`,
      js: ``
    },
    validationRules: [
      { type: "domQuery", target: "html", selector: "table thead th", message: "Add header cells inside a <thead>." },
      { type: "domQuery", target: "html", selector: "table tbody tr", message: "Add at least one row inside <tbody>." },
      { type: "count", target: "html", pattern: /<tr[\s>]/g, min: 2, message: "Add at least two <tr> rows total." }
    ]
  },
  {
    id: "html-05", title: "Native Modal Dialog", technology: "HTML", difficulty: "Medium",
    xp: 100, estimatedTime: "20 min",
    description: "Use the native <dialog> element to build a confirmation modal.",
    instructions: {
      description: "Wire up the built-in <dialog> element with a button that opens it.",
      requirements: ["Include a <dialog> element", "Include a <button> that opens the dialog", "Give the dialog a heading"],
      expected: "Clicking the button opens a native dialog box with a title.",
      hints: ["dialog.showModal() opens it.", "dialog.close() dismisses it."]
    },
    starterCode: {
      html: `<button id="openBtn">Delete item</button>\n<dialog id="confirmDialog">\n  <!-- add heading + close button -->\n</dialog>\n`,
      css: `dialog { border-radius: 8px; border: none; padding: 20px; }\nbutton { padding: 8px 14px; }`,
      js: `const openBtn = document.getElementById('openBtn');\nconst confirmDialog = document.getElementById('confirmDialog');\nopenBtn.addEventListener('click', () => confirmDialog.showModal());\n`
    },
    validationRules: [
      { type: "domQuery", target: "html", selector: "dialog", message: "Add a <dialog> element." },
      { type: "domQuery", target: "html", selector: "dialog h2, dialog h3", message: "Give the dialog a heading." },
      { type: "contains", target: "js", pattern: /showModal\s*\(/, message: "Call showModal() to open the dialog." }
    ]
  },
  {
    id: "html-06", title: "Definition List", technology: "HTML", difficulty: "Easy",
    xp: 50, estimatedTime: "8 min",
    description: "Document three CSS terms using a definition list.",
    instructions: {
      description: "Use <dl>, <dt> and <dd> to pair terms with their definitions.",
      requirements: ["Use a <dl> element", "Include at least two <dt> terms", "Include a matching <dd> for each term"],
      expected: "Terms render in bold with indented definitions beneath them.",
      hints: ["<dt> is the term, <dd> is the description."]
    },
    starterCode: { html: `<dl>\n  <!-- add terms -->\n</dl>\n`, css: `dt { font-weight: 600; }\ndd { margin: 0 0 12px 0; color: #555; }`, js: `` },
    validationRules: [
      { type: "domQuery", target: "html", selector: "dl", message: "Add a <dl> element." },
      { type: "count", target: "html", pattern: /<dt[\s>]/g, min: 2, message: "Add at least two <dt> terms." },
      { type: "count", target: "html", pattern: /<dd[\s>]/g, min: 2, message: "Add a <dd> definition for each term." }
    ]
  },
  {
    id: "html-07", title: "Video Embed with Controls", technology: "HTML", difficulty: "Easy",
    xp: 50, estimatedTime: "10 min",
    description: "Embed a native HTML5 video with playback controls.",
    instructions: {
      description: "Add a <video> element that shows browser-native controls and a fallback message.",
      requirements: ["Include a <video> element", "Add the 'controls' attribute", "Include fallback text inside the video tag"],
      expected: "A video player with visible controls renders in the preview.",
      hints: ["Text between <video></video> only shows if video isn't supported."]
    },
    starterCode: { html: `<video>\n  <!-- add source + fallback -->\n</video>\n`, css: `video { width: 100%; max-width: 360px; border-radius: 8px; }`, js: `` },
    validationRules: [
      { type: "domQuery", target: "html", selector: "video[controls]", message: "Add the 'controls' attribute to the video." },
      { type: "contains", target: "html", pattern: /<video[^>]*>[^<]*\S/, message: "Add fallback text inside the <video> tags." }
    ]
  },
  {
    id: "html-08", title: "Multi-Step Form Fieldsets", technology: "HTML", difficulty: "Hard",
    xp: 200, estimatedTime: "30 min",
    description: "Group a checkout form into logical fieldsets.",
    instructions: {
      description: "Use <fieldset> and <legend> to group shipping and payment fields separately.",
      requirements: ["Use at least two <fieldset> elements", "Each fieldset needs a <legend>", "Include a required input somewhere"],
      expected: "Two visually grouped sections render, each with a bold caption.",
      hints: ["<legend> must be the first child of <fieldset>.", "The 'required' attribute triggers native validation."]
    },
    starterCode: { html: `<form>\n  <!-- add two fieldsets -->\n</form>\n`, css: `fieldset { margin-bottom: 16px; border-radius: 8px; }\nlegend { font-weight: 600; padding: 0 6px; }`, js: `` },
    validationRules: [
      { type: "count", target: "html", pattern: /<fieldset[\s>]/g, min: 2, message: "Add at least two <fieldset> elements." },
      { type: "count", target: "html", pattern: /<legend[\s>]/g, min: 2, message: "Give every fieldset a <legend>." },
      { type: "domQuery", target: "html", selector: "[required]", message: "Mark at least one field as required." }
    ]
  },
  {
    id: "html-09", title: "Progress & Meter", technology: "HTML", difficulty: "Medium",
    xp: 100, estimatedTime: "15 min",
    description: "Show upload progress and disk usage using native elements.",
    instructions: {
      description: "Use <progress> and <meter> — two elements many developers forget exist.",
      requirements: ["Include a <progress> element with a value and max", "Include a <meter> element with value/min/max"],
      expected: "A progress bar and a gauge-style meter render side by side.",
      hints: ["<progress> is for task completion.", "<meter> is for a known-range measurement like disk usage."]
    },
    starterCode: { html: `<!-- add progress + meter -->\n`, css: `progress, meter { width: 220px; display: block; margin-bottom: 12px; }`, js: `` },
    validationRules: [
      { type: "domQuery", target: "html", selector: "progress[value][max]", message: "Add a <progress> element with value and max." },
      { type: "domQuery", target: "html", selector: "meter[value]", message: "Add a <meter> element with a value." }
    ]
  },
  {
    id: "html-10", title: "Article with Figure", technology: "HTML", difficulty: "Hard",
    xp: 200, estimatedTime: "25 min",
    description: "Combine <article>, <figure> and <figcaption> in one composition.",
    instructions: {
      description: "Write a self-contained article that includes a captioned figure and a time element.",
      requirements: ["Use an <article> element", "Include a <figure> with a <figcaption>", "Include a <time> element with a datetime attribute"],
      expected: "An article renders with an image block, a caption beneath it, and a published date.",
      hints: ["<time datetime=\"2026-01-05\"> lets machines parse dates reliably."]
    },
    starterCode: { html: `<!-- build the article -->\n`, css: `article { max-width: 480px; font-family: sans-serif; }\nfigcaption { font-size: 13px; color: #666; margin-top: 6px; }`, js: `` },
    validationRules: [
      { type: "domQuery", target: "html", selector: "article", message: "Wrap the content in an <article>." },
      { type: "domQuery", target: "html", selector: "figure figcaption", message: "Add a <figcaption> inside a <figure>." },
      { type: "domQuery", target: "html", selector: "time[datetime]", message: "Add a <time> element with a datetime attribute." }
    ]
  },

  /* ----------------------------- CSS (10) ----------------------------- */
  {
    id: "css-01", title: "Center a Box", technology: "CSS", difficulty: "Easy",
    xp: 50, estimatedTime: "8 min",
    description: "Perfectly center a box both horizontally and vertically using Flexbox.",
    instructions: {
      description: "Style the .stage container so the .box sits dead-center inside it.",
      requirements: ["Give .stage display: flex", "Center children on the main axis", "Center children on the cross axis"],
      expected: "A small colored square sits centered inside a tall bordered container.",
      hints: ["justify-content handles the main axis.", "align-items handles the cross axis."]
    },
    starterCode: {
      html: `<div class="stage">\n  <div class="box"></div>\n</div>\n`,
      css: `.stage {\n  height: 240px;\n  border: 1px dashed #999;\n  /* center the box */\n}\n.box {\n  width: 60px;\n  height: 60px;\n  background: #5b8cff;\n  border-radius: 6px;\n}\n`,
      js: ``
    },
    validationRules: [
      { type: "contains", target: "css", pattern: /display\s*:\s*flex/, message: "Set display: flex on .stage." },
      { type: "contains", target: "css", pattern: /justify-content\s*:\s*center/, message: "Add justify-content: center." },
      { type: "contains", target: "css", pattern: /align-items\s*:\s*center/, message: "Add align-items: center." }
    ]
  },
  {
    id: "css-02", title: "Responsive Card", technology: "CSS", difficulty: "Medium",
    xp: 100, estimatedTime: "18 min",
    description: "Style a product card with a shadow, radius and hover lift.",
    instructions: {
      description: "Turn the plain .card into a polished card component.",
      requirements: ["Add a border-radius of at least 8px", "Add a box-shadow", "Add a hover state that changes transform"],
      expected: "A card with soft rounded corners lifts slightly on hover.",
      hints: [":hover { transform: translateY(-4px); } is a classic lift effect."]
    },
    starterCode: {
      html: `<div class="card">\n  <h3>Wireless Headphones</h3>\n  <p>$79.00</p>\n</div>\n`,
      css: `.card {\n  padding: 20px;\n  background: white;\n  width: 220px;\n  font-family: sans-serif;\n  transition: transform 0.15s ease;\n  /* add radius + shadow + hover */\n}\n`,
      js: ``
    },
    validationRules: [
      { type: "contains", target: "css", pattern: /border-radius\s*:\s*(?:[89]|1\d)px/, message: "Add a border-radius of at least 8px." },
      { type: "contains", target: "css", pattern: /box-shadow\s*:/, message: "Add a box-shadow." },
      { type: "contains", target: "css", pattern: /\.card:hover\s*{[^}]*transform/, message: "Add a :hover rule that changes transform." }
    ]
  },
  {
    id: "css-03", title: "Three Column Grid", technology: "CSS", difficulty: "Medium",
    xp: 100, estimatedTime: "20 min",
    description: "Lay out six tiles in a three-column CSS grid.",
    instructions: {
      description: "Use CSS Grid to arrange .tile elements into exactly three equal columns.",
      requirements: ["Use display: grid on .grid", "Define 3 equal columns with grid-template-columns", "Add a gap between tiles"],
      expected: "Six tiles arrange into two rows of three equal columns with visible gutters.",
      hints: ["repeat(3, 1fr) is the idiomatic way to define three equal tracks."]
    },
    starterCode: {
      html: `<div class="grid">\n${Array.from({length:6}).map((_,i)=>`  <div class="tile">${i+1}</div>\n`).join("")}</div>\n`,
      css: `.tile { background: #dbe4ff; padding: 24px; text-align: center; border-radius: 6px; font-family: sans-serif; }\n.grid {\n  /* make this a 3-column grid with a gap */\n}\n`,
      js: ``
    },
    validationRules: [
      { type: "contains", target: "css", pattern: /display\s*:\s*grid/, message: "Set display: grid on .grid." },
      { type: "contains", target: "css", pattern: /grid-template-columns\s*:\s*repeat\(\s*3/, message: "Define three columns with grid-template-columns: repeat(3, ...)." },
      { type: "contains", target: "css", pattern: /gap\s*:/, message: "Add a gap between tiles." }
    ]
  },
  {
    id: "css-04", title: "Custom Properties Theme", technology: "CSS", difficulty: "Easy",
    xp: 50, estimatedTime: "10 min",
    description: "Define and use CSS custom properties for a two-color theme.",
    instructions: {
      description: "Declare --brand and --ink variables on :root and use them on the button.",
      requirements: ["Declare --brand on :root", "Declare --ink on :root", "Use var(--brand) as the button background"],
      expected: "The button picks up its color entirely from the custom properties.",
      hints: ["Custom properties are declared like --name: value; inside a selector."]
    },
    starterCode: { html: `<button class="cta">Get started</button>\n`, css: `:root {\n  /* declare --brand and --ink here */\n}\n.cta {\n  padding: 10px 18px;\n  border: none;\n  border-radius: 6px;\n  color: white;\n  /* use var(--brand) for background */\n}`, js: `` },
    validationRules: [
      { type: "contains", target: "css", pattern: /--brand\s*:/, message: "Declare a --brand custom property." },
      { type: "contains", target: "css", pattern: /--ink\s*:/, message: "Declare an --ink custom property." },
      { type: "contains", target: "css", pattern: /background(?:-color)?\s*:\s*var\(--brand\)/, message: "Use var(--brand) for the button's background." }
    ]
  },
  {
    id: "css-05", title: "Sticky Header", technology: "CSS", difficulty: "Easy",
    xp: 50, estimatedTime: "10 min",
    description: "Make a navigation bar stick to the top while scrolling.",
    instructions: {
      description: "Keep .nav pinned to the top of the viewport as the page scrolls.",
      requirements: ["Set position: sticky on .nav", "Set top: 0 on .nav", "Give .nav a background color so content doesn't show through"],
      expected: "Scrolling the tall content keeps the navigation bar fixed at the top.",
      hints: ["sticky needs a defined top offset to activate."]
    },
    starterCode: { html: `<nav class="nav">Site Nav</nav>\n<div class="content">${Array.from({length:20}).map(()=>"<p>Scroll content</p>\n").join("")}</div>`, css: `.nav {\n  padding: 14px;\n  font-family: sans-serif;\n  /* make it stick */\n}\n.content p { padding: 6px 14px; }`, js: `` },
    validationRules: [
      { type: "contains", target: "css", pattern: /position\s*:\s*sticky/, message: "Set position: sticky on .nav." },
      { type: "contains", target: "css", pattern: /top\s*:\s*0/, message: "Set top: 0 on .nav." },
      { type: "contains", target: "css", pattern: /\.nav\s*{[^}]*background/, message: "Give .nav a background color." }
    ]
  },
  {
    id: "css-06", title: "Animated Loading Spinner", technology: "CSS", difficulty: "Medium",
    xp: 100, estimatedTime: "18 min",
    description: "Build a spinning loader using only a @keyframes animation.",
    instructions: {
      description: "Animate .spinner to rotate continuously using a keyframes rule.",
      requirements: ["Define a @keyframes rule", "Apply the animation to .spinner", "Loop it infinitely"],
      expected: "A ring shape spins continuously without stopping.",
      hints: ["animation: spin 1s linear infinite; is a common pattern."]
    },
    starterCode: { html: `<div class="spinner"></div>\n`, css: `.spinner {\n  width: 40px;\n  height: 40px;\n  border: 4px solid #ddd;\n  border-top-color: #5b8cff;\n  border-radius: 50%;\n  /* add the keyframes animation */\n}\n`, js: `` },
    validationRules: [
      { type: "contains", target: "css", pattern: /@keyframes\s+\w+/, message: "Define a @keyframes rule." },
      { type: "contains", target: "css", pattern: /animation\s*:\s*[\w.]+ /, message: "Apply an animation to .spinner." },
      { type: "contains", target: "css", pattern: /infinite/, message: "Make the animation loop infinitely." }
    ]
  },
  {
    id: "css-07", title: "Truncate Text with Ellipsis", technology: "CSS", difficulty: "Easy",
    xp: 50, estimatedTime: "8 min",
    description: "Truncate a long single line of text with an ellipsis.",
    instructions: {
      description: "Prevent .title from wrapping and cut it off with '…' when it overflows.",
      requirements: ["Set white-space: nowrap", "Set overflow: hidden", "Set text-overflow: ellipsis"],
      expected: "The long heading is clipped to one line ending in an ellipsis.",
      hints: ["All three properties are required together for ellipsis truncation."]
    },
    starterCode: { html: `<h2 class="title">This is an extremely long product title that should not wrap onto a second line</h2>\n`, css: `.title {\n  width: 240px;\n  border: 1px solid #ccc;\n  padding: 8px;\n  font-family: sans-serif;\n  /* truncate it */\n}`, js: `` },
    validationRules: [
      { type: "contains", target: "css", pattern: /white-space\s*:\s*nowrap/, message: "Set white-space: nowrap." },
      { type: "contains", target: "css", pattern: /overflow\s*:\s*hidden/, message: "Set overflow: hidden." },
      { type: "contains", target: "css", pattern: /text-overflow\s*:\s*ellipsis/, message: "Set text-overflow: ellipsis." }
    ]
  },
  {
    id: "css-08", title: "Responsive Navbar Collapse", technology: "CSS", difficulty: "Hard",
    xp: 200, estimatedTime: "28 min",
    description: "Hide navigation links behind a media query on small screens.",
    instructions: {
      description: "Use a media query so .links stack vertically and .menu-btn appears only below 600px.",
      requirements: ["Add a media query with max-width: 600px", "Inside it, set .links to display: none", "Inside it, set .menu-btn to display: block"],
      expected: "Resizing the preview narrow hides the links and reveals a menu button.",
      hints: ["@media (max-width: 600px) { ... } is the syntax."]
    },
    starterCode: { html: `<nav class="nav">\n  <div class="links"><a href="#">Home</a><a href="#">Docs</a></div>\n  <button class="menu-btn">☰</button>\n</nav>`, css: `.nav { display: flex; justify-content: space-between; padding: 12px; font-family: sans-serif; }\n.menu-btn { display: none; border: none; background: none; font-size: 20px; }\n/* add the media query */`, js: `` },
    validationRules: [
      { type: "contains", target: "css", pattern: /@media\s*\([^)]*max-width\s*:\s*600px/, message: "Add a media query with max-width: 600px." },
      { type: "contains", target: "css", pattern: /@media[^{]*{[^}]*\.links\s*{[^}]*display\s*:\s*none/, message: "Hide .links inside the media query." },
      { type: "contains", target: "css", pattern: /@media[^{]*{[\s\S]*\.menu-btn\s*{[^}]*display\s*:\s*block/, message: "Show .menu-btn inside the media query." }
    ]
  },
  {
    id: "css-09", title: "Gradient Text", technology: "CSS", difficulty: "Medium",
    xp: 100, estimatedTime: "15 min",
    description: "Fill heading text with a linear gradient instead of a flat color.",
    instructions: {
      description: "Clip a background gradient to the text shape of .headline.",
      requirements: ["Set a background with linear-gradient()", "Set background-clip: text (with -webkit- prefix)", "Set color: transparent"],
      expected: "The heading text is filled with a smooth color gradient instead of a solid color.",
      hints: ["-webkit-background-clip: text; is required for broad support."]
    },
    starterCode: { html: `<h1 class="headline">Ship faster</h1>\n`, css: `.headline {\n  font-family: sans-serif;\n  font-size: 48px;\n  font-weight: 800;\n  display: inline-block;\n  /* add the gradient fill */\n}`, js: `` },
    validationRules: [
      { type: "contains", target: "css", pattern: /linear-gradient\(/, message: "Use a linear-gradient() background." },
      { type: "contains", target: "css", pattern: /-webkit-background-clip\s*:\s*text/, message: "Add -webkit-background-clip: text." },
      { type: "contains", target: "css", pattern: /color\s*:\s*transparent/, message: "Set color: transparent." }
    ]
  },
  {
    id: "css-10", title: "Aspect-Ratio Media Box", technology: "CSS", difficulty: "Hard",
    xp: 200, estimatedTime: "25 min",
    description: "Keep a thumbnail locked to a 16:9 ratio at any width using object-fit.",
    instructions: {
      description: "Use the modern aspect-ratio property together with object-fit so the image never distorts.",
      requirements: ["Set aspect-ratio: 16 / 9 on .thumb", "Set width: 100% on .thumb", "Set object-fit: cover on .thumb img"],
      expected: "The image fills a 16:9 box completely without stretching, regardless of width.",
      hints: ["aspect-ratio replaces the old 'padding-bottom hack'."]
    },
    starterCode: { html: `<div class="thumb"><img src="https://picsum.photos/600/400" /></div>\n`, css: `.thumb {\n  overflow: hidden;\n  border-radius: 8px;\n  /* lock the ratio */\n}\n.thumb img {\n  width: 100%;\n  height: 100%;\n  /* prevent distortion */\n}`, js: `` },
    validationRules: [
      { type: "contains", target: "css", pattern: /aspect-ratio\s*:\s*16\s*\/\s*9/, message: "Set aspect-ratio: 16 / 9 on .thumb." },
      { type: "contains", target: "css", pattern: /\.thumb\s*{[^}]*width\s*:\s*100%/, message: "Set width: 100% on .thumb." },
      { type: "contains", target: "css", pattern: /object-fit\s*:\s*cover/, message: "Set object-fit: cover on the image." }
    ]
  },

  /* -------------------------- JavaScript (10) -------------------------- */
  {
    id: "js-01", title: "Interactive Counter", technology: "JavaScript", difficulty: "Easy",
    xp: 50, estimatedTime: "10 min",
    description: "Wire up increment and decrement buttons to a counter display.",
    instructions: {
      description: "Make the +/- buttons change the number shown in #count.",
      requirements: ["Attach a click listener to #increment", "Attach a click listener to #decrement", "Update the text content of #count"],
      expected: "Clicking + raises the number, clicking - lowers it.",
      hints: ["element.textContent = value; updates the visible number."]
    },
    starterCode: {
      html: `<div class="counter">\n  <button id="decrement">-</button>\n  <span id="count">0</span>\n  <button id="increment">+</button>\n</div>\n`,
      css: `.counter { display: flex; gap: 12px; align-items: center; font-family: sans-serif; font-size: 20px; }\nbutton { width: 36px; height: 36px; }`,
      js: `// wire up the buttons\nlet count = 0;\n`
    },
    validationRules: [
      { type: "contains", target: "js", pattern: /getElementById\(['"]increment['"]\)/, message: "Reference #increment in your JavaScript." },
      { type: "contains", target: "js", pattern: /getElementById\(['"]decrement['"]\)/, message: "Reference #decrement in your JavaScript." },
      { type: "contains", target: "js", pattern: /addEventListener\(['"]click['"]/, message: "Attach click listeners to the buttons." },
      { type: "contains", target: "js", pattern: /textContent/, message: "Update #count's textContent." }
    ]
  },
  {
    id: "js-02", title: "Array Filter & Map", technology: "JavaScript", difficulty: "Easy",
    xp: 50, estimatedTime: "12 min",
    description: "Render only in-stock products, formatted as price strings.",
    instructions: {
      description: "Use .filter() and .map() on the products array, then render the results into #list.",
      requirements: ["Use .filter() to remove out-of-stock items", "Use .map() to build display strings", "Render the results as <li> elements inside #list"],
      expected: "Only in-stock products render, each showing name and price.",
      hints: ["Array methods chain: products.filter(...).map(...)"]
    },
    starterCode: {
      html: `<ul id="list"></ul>\n`,
      css: `#list { font-family: sans-serif; }`,
      js: `const products = [\n  { name: "Keyboard", price: 59, inStock: true },\n  { name: "Monitor", price: 199, inStock: false },\n  { name: "Mouse", price: 29, inStock: true }\n];\n\n// filter, map, and render into #list\n`
    },
    validationRules: [
      { type: "contains", target: "js", pattern: /\.filter\(/, message: "Use Array.prototype.filter()." },
      { type: "contains", target: "js", pattern: /\.map\(/, message: "Use Array.prototype.map()." },
      { type: "contains", target: "js", pattern: /getElementById\(['"]list['"]\)/, message: "Render into the #list element." }
    ]
  },
  {
    id: "js-03", title: "Debounced Search Input", technology: "JavaScript", difficulty: "Medium",
    xp: 100, estimatedTime: "20 min",
    description: "Debounce an input event so a search function fires 300ms after typing stops.",
    instructions: {
      description: "Wrap the search handler in a debounce so it isn't called on every keystroke.",
      requirements: ["Use setTimeout inside the input handler", "Use clearTimeout to reset the pending timer", "Attach the handler to the 'input' event"],
      expected: "Typing quickly only triggers one search call after you stop typing.",
      hints: ["Store the timer id in a variable outside the handler so it persists across calls."]
    },
    starterCode: {
      html: `<input id="search" placeholder="Search..." />\n<p id="result"></p>`,
      css: `input { padding: 8px; font-size: 14px; } #result { font-family: sans-serif; color: #555; }`,
      js: `const search = document.getElementById('search');\nconst result = document.getElementById('result');\nlet timer;\n\nfunction runSearch(value) {\n  result.textContent = 'Searching for: ' + value;\n}\n\n// debounce this with setTimeout/clearTimeout on the input event\n`
    },
    validationRules: [
      { type: "contains", target: "js", pattern: /setTimeout\(/, message: "Use setTimeout to delay the search." },
      { type: "contains", target: "js", pattern: /clearTimeout\(/, message: "Use clearTimeout to cancel the pending timer." },
      { type: "contains", target: "js", pattern: /addEventListener\(['"]input['"]/, message: "Listen for the 'input' event." }
    ]
  },
  {
    id: "js-04", title: "LocalStorage To-Do List", technology: "JavaScript", difficulty: "Medium",
    xp: 100, estimatedTime: "25 min",
    description: "Persist a to-do list to localStorage so it survives a refresh.",
    instructions: {
      description: "Save the todos array to localStorage on every change, and load it back on start.",
      requirements: ["Call localStorage.setItem to save todos", "Call localStorage.getItem to load todos", "Use JSON.stringify and JSON.parse"],
      expected: "Adding a to-do and reloading the preview keeps the item in the list.",
      hints: ["JSON.stringify(array) turns it into a storable string."]
    },
    starterCode: {
      html: `<input id="todoInput" placeholder="New task" />\n<button id="addBtn">Add</button>\n<ul id="todoList"></ul>`,
      css: `#todoList { font-family: sans-serif; } input { padding: 6px; }`,
      js: `const KEY = 'demo-todos';\nlet todos = [];\n\n// load todos from localStorage on start\n\nfunction render() {\n  const list = document.getElementById('todoList');\n  list.innerHTML = '';\n  todos.forEach(t => {\n    const li = document.createElement('li');\n    li.textContent = t;\n    list.appendChild(li);\n  });\n}\n\ndocument.getElementById('addBtn').addEventListener('click', () => {\n  const input = document.getElementById('todoInput');\n  if (!input.value) return;\n  todos.push(input.value);\n  input.value = '';\n  // save todos to localStorage here\n  render();\n});\n\nrender();\n`
    },
    validationRules: [
      { type: "contains", target: "js", pattern: /localStorage\.setItem\(/, message: "Save todos with localStorage.setItem." },
      { type: "contains", target: "js", pattern: /localStorage\.getItem\(/, message: "Load todos with localStorage.getItem." },
      { type: "contains", target: "js", pattern: /JSON\.stringify\(/, message: "Use JSON.stringify to serialize the array." },
      { type: "contains", target: "js", pattern: /JSON\.parse\(/, message: "Use JSON.parse to read it back." }
    ]
  },
  {
    id: "js-05", title: "Fetch and Render (Mock)", technology: "JavaScript", difficulty: "Medium",
    xp: 100, estimatedTime: "18 min",
    description: "Use Promises to simulate an API call and render the resolved data.",
    instructions: {
      description: "Call mockFetchUser() and render the returned name once the promise resolves.",
      requirements: ["Call mockFetchUser()", "Use .then() to handle the resolved value", "Render the user's name into #userCard"],
      expected: "After a short delay, the user's name appears in the card.",
      hints: ["mockFetchUser() already returns a Promise — you don't need to build one."]
    },
    starterCode: {
      html: `<div id="userCard">Loading...</div>`,
      css: `#userCard { font-family: sans-serif; padding: 12px; border: 1px solid #ddd; border-radius: 6px; width: 200px; }`,
      js: `function mockFetchUser() {\n  return new Promise(resolve => {\n    setTimeout(() => resolve({ name: 'Amelia Chen' }), 400);\n  });\n}\n\n// call mockFetchUser and render the name into #userCard\n`
    },
    validationRules: [
      { type: "contains", target: "js", pattern: /mockFetchUser\(\)/, message: "Call mockFetchUser()." },
      { type: "contains", target: "js", pattern: /\.then\(/, message: "Handle the result with .then()." },
      { type: "contains", target: "js", pattern: /getElementById\(['"]userCard['"]\)/, message: "Render into #userCard." }
    ]
  },
  {
    id: "js-06", title: "Custom Event Emitter", technology: "JavaScript", difficulty: "Hard",
    xp: 200, estimatedTime: "30 min",
    description: "Build a minimal pub/sub event emitter class from scratch.",
    instructions: {
      description: "Implement a class with on() and emit() methods, no libraries.",
      requirements: ["Define a class (or constructor function)", "Implement an on(event, handler) method", "Implement an emit(event, data) method that calls stored handlers"],
      expected: "Subscribing to 'greet' and emitting it logs the passed data to the page.",
      hints: ["Store handlers in an object keyed by event name, each value an array of functions."]
    },
    starterCode: {
      html: `<div id="log"></div>`,
      css: `#log { font-family: monospace; white-space: pre-line; }`,
      js: `// build a small event emitter\nclass EventEmitter {\n  constructor() {\n    this.events = {};\n  }\n  // implement on(event, handler)\n  // implement emit(event, data)\n}\n\nconst bus = new EventEmitter();\nbus.on('greet', (data) => {\n  document.getElementById('log').textContent += 'Hello, ' + data + '\\n';\n});\nbus.emit('greet', 'CodeArena');\n`
    },
    validationRules: [
      { type: "contains", target: "js", pattern: /class\s+EventEmitter/, message: "Define the EventEmitter class." },
      { type: "contains", target: "js", pattern: /\bon\s*\(\s*event/, message: "Implement an on(event, handler) method." },
      { type: "contains", target: "js", pattern: /\bemit\s*\(\s*event/, message: "Implement an emit(event, data) method." }
    ]
  },
  {
    id: "js-07", title: "Form Validation", technology: "JavaScript", difficulty: "Medium",
    xp: 100, estimatedTime: "20 min",
    description: "Validate an email field on submit and show an inline error.",
    instructions: {
      description: "Prevent submission and show an error message when the email is invalid.",
      requirements: ["Listen for the form's 'submit' event", "Call preventDefault() when invalid", "Test the value with a regular expression"],
      expected: "Submitting an invalid email shows an error instead of clearing the form.",
      hints: ["A simple check like /\\S+@\\S+\\.\\S+/ is enough for this exercise."]
    },
    starterCode: {
      html: `<form id="signupForm">\n  <input id="email" placeholder="you@example.com" />\n  <button type="submit">Sign up</button>\n  <p id="error" style="color:#e5484d;"></p>\n</form>`,
      css: `form { display: grid; gap: 8px; max-width: 260px; font-family: sans-serif; } input { padding: 8px; }`,
      js: `const form = document.getElementById('signupForm');\nconst error = document.getElementById('error');\n\n// listen for submit, validate the email, prevent default if invalid\n`
    },
    validationRules: [
      { type: "contains", target: "js", pattern: /addEventListener\(['"]submit['"]/, message: "Listen for the form's submit event." },
      { type: "contains", target: "js", pattern: /preventDefault\(\)/, message: "Call preventDefault() to stop the page reload." },
      { type: "contains", target: "js", pattern: /\/[^/]*@[^/]*\/|new RegExp/, message: "Validate the email using a regular expression." }
    ]
  },
  {
    id: "js-08", title: "Drag to Reorder", technology: "JavaScript", difficulty: "Hard",
    xp: 200, estimatedTime: "30 min",
    description: "Make list items draggable and reorderable using the native Drag and Drop API.",
    instructions: {
      description: "Enable dragstart/dragover/drop handlers so items can be reordered by dragging.",
      requirements: ["Set draggable = true on each item", "Handle the 'dragstart' event", "Handle the 'drop' event"],
      expected: "Dragging a list item over another and dropping it reorders the list.",
      hints: ["event.preventDefault() inside 'dragover' is required to allow dropping."]
    },
    starterCode: {
      html: `<ul id="sortable">\n  <li draggable="true">Design</li>\n  <li draggable="true">Develop</li>\n  <li draggable="true">Deploy</li>\n</ul>`,
      css: `#sortable li { padding: 10px; margin-bottom: 6px; background: #eef1f8; border-radius: 6px; font-family: sans-serif; cursor: grab; }`,
      js: `const list = document.getElementById('sortable');\nlet dragged;\n\n// handle dragstart, dragover, and drop on the <li> items\n`
    },
    validationRules: [
      { type: "contains", target: "js", pattern: /addEventListener\(['"]dragstart['"]/, message: "Handle the 'dragstart' event." },
      { type: "contains", target: "js", pattern: /addEventListener\(['"]dragover['"]/, message: "Handle the 'dragover' event." },
      { type: "contains", target: "js", pattern: /addEventListener\(['"]drop['"]/, message: "Handle the 'drop' event." }
    ]
  },
  {
    id: "js-09", title: "Simple State Store", technology: "JavaScript", difficulty: "Hard",
    xp: 200, estimatedTime: "28 min",
    description: "Build a tiny observable state container similar to a mini Redux.",
    instructions: {
      description: "Implement getState, setState and subscribe on a single store object.",
      requirements: ["Implement a getState() function", "Implement a setState(partial) function that merges state", "Implement a subscribe(fn) function that notifies listeners on change"],
      expected: "Clicking the button updates the count shown on the page via the subscriber.",
      hints: ["setState should call every subscribed function after merging the update."]
    },
    starterCode: {
      html: `<button id="incBtn">Increment</button>\n<p id="display">Count: 0</p>`,
      css: `button { padding: 8px 14px; } #display { font-family: sans-serif; }`,
      js: `function createStore(initialState) {\n  let state = initialState;\n  let listeners = [];\n  return {\n    // implement getState, setState, subscribe\n  };\n}\n\nconst store = createStore({ count: 0 });\nstore.subscribe((state) => {\n  document.getElementById('display').textContent = 'Count: ' + state.count;\n});\n\ndocument.getElementById('incBtn').addEventListener('click', () => {\n  store.setState({ count: store.getState().count + 1 });\n});\n`
    },
    validationRules: [
      { type: "contains", target: "js", pattern: /getState\s*\(/, message: "Implement getState()." },
      { type: "contains", target: "js", pattern: /setState\s*\(/, message: "Implement setState()." },
      { type: "contains", target: "js", pattern: /subscribe\s*\(/, message: "Implement subscribe()." }
    ]
  },
  {
    id: "js-10", title: "Keyboard Shortcuts", technology: "JavaScript", difficulty: "Medium",
    xp: 100, estimatedTime: "18 min",
    description: "Trigger a save action with the Ctrl/Cmd+S keyboard shortcut.",
    instructions: {
      description: "Listen for keydown at the document level and intercept Ctrl/Cmd+S.",
      requirements: ["Listen for 'keydown' on document", "Check for the 's' key combined with ctrlKey or metaKey", "Call preventDefault() to stop the browser's save dialog"],
      expected: "Pressing Ctrl+S (or Cmd+S on Mac) shows a 'Saved!' message instead of opening the browser dialog.",
      hints: ["event.metaKey covers Cmd on macOS; event.ctrlKey covers Ctrl on Windows/Linux."]
    },
    starterCode: {
      html: `<p>Press Ctrl+S (or Cmd+S)</p>\n<p id="status"></p>`,
      css: `body { font-family: sans-serif; }`,
      js: `// listen for keydown on document and intercept Ctrl/Cmd+S\n`
    },
    validationRules: [
      { type: "contains", target: "js", pattern: /addEventListener\(['"]keydown['"]/, message: "Listen for 'keydown' on the document." },
      { type: "contains", target: "js", pattern: /(ctrlKey|metaKey)/, message: "Check event.ctrlKey or event.metaKey." },
      { type: "contains", target: "js", pattern: /preventDefault\(\)/, message: "Call preventDefault() to stop the browser save dialog." }
    ]
  }
];

/* Difficulty → XP lookup, used as a fallback / sanity check elsewhere. */
const XP_BY_DIFFICULTY = { Easy: 50, Medium: 100, Hard: 200 };
