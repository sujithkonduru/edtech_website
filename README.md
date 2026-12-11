# Stackenzo EdTech

Premium, responsive Stackenzo EdTech website built with React, TypeScript, Vite, Framer Motion, and interactive Three.js project scenes on its School and College Programs landing pages.

## Run locally

On Windows, extract the project ZIP and double-click `start.bat`. It installs the project dependencies the first time, then starts the development server. Open the localhost address printed in the terminal (Vite automatically selects another available port if 5173 is busy). Keep the terminal window open while using the site.

Alternatively, from this folder run:

```sh
npm install
npm run dev
```

## Program and course landing pages

The main navigation opens the dedicated `/about` page and the `/school-programs`, `/college-programs`, and `/courses` directories. School and college program links on the home page open their individual detail pages. The home page also includes the featured robotics project at `/#projects`; its detail view documents the ultrasonic object-avoidance rover and uses the supplied robotics imagery.

## School program pages

The School Programs section links to six dedicated pages under `/school-programs/`: AI + Robotics Bootcamp, AI + Robotics Lab, School Expo Projects, Integrated STEM Lab, Teacher Development Programs, and Technology Awareness Program. Each page follows the supplied program flow: title, description and program detail, outcomes, a traditional-versus-Stackenzo comparison, audience, gallery, school/institution partners, a program-specific enquiry form, and a final call to action. Enquiries prepare an email draft addressed to `hello@stackenzo.com`; the site does not send or store form submissions. Gallery photos are illustrative until approved Stackenzo session photos are provided; partner logos are not fabricated. Static hosting should serve `index.html` as the fallback for these routes.

The College Programs section links to dedicated `/college-programs/` pages for Technology Awareness Programs, Hackathons, B.Tech Internship Programs, Industry-Oriented Technical Workshops, and Faculty Development Programs (FDP). They use the same content flow and program-specific enquiry forms. The supplied `FDP's.docx` contains Hackathons content rather than an FDP brief, so the FDP page is explicitly marked as a provisional outline until its source content is confirmed.

The Courses section lists the 11 categories from `Courses.docx` as name links. Each category has a dedicated `/courses/` page with its exact course titles, a practical-learning overview, intended audience, and an enquiry form with that category preselected.

## Production build

```sh
npm run build
npm run preview
```

The static production site is written to `dist/`. Deploy that folder to any static host configured to serve `index.html` as the fallback for routes.

## Enquiry form integration

The form validates required fields in the browser and prepares a message for `hello@stackenzo.com` in the visitor’s email app. The website itself does not deliver or store the enquiry. For direct submission, connect a server-side endpoint or approved form service, add server-side validation and spam protection, and update `Contact.submit` in `src/main.tsx`. Do not put service credentials in browser code.

## Content notes

- Contact details and social links are sourced from Stackenzo’s official website.
- Course categories and course titles are transcribed from the supplied Courses document; schedules and course availability should be confirmed with Stackenzo.
- The interactive rover is an original procedural 3D model based on the supplied Stackenzo STEM DIY robotics kit photo; no external model is embedded. The hero includes orbit, pan, zoom, component hover notes, signal-flow animation, and explode/reassemble teaching states.
- The dedicated About page reuses the site's existing vision, mission, and leadership information. The Gallery and featured project use the supplied local robotics and learning images rather than unrelated stock photos.
- The official phone number is intentionally unset in `src/config/contact.ts`. Contact and footer call/WhatsApp links remain hidden until the verified number is added there.
- The impact figures follow the supplied visual reference and animate on scroll; confirm their current accuracy before production. Vision and mission copy is adapted from published Stackenzo material. Team profiles use publicly named leadership: Syamanth Vishnu Thummalapalli (Founder) and Alimili Durga Charan (Head of Research & Development).
- The School Programs card uses a generated image of students building a STEM robotics rover. Other course and college images load from Unsplash; replace them with approved Stackenzo imagery for production.

## SEO files

`index.html` contains title, description, Open Graph, theme-color, and canonical metadata. `public/robots.txt` and `public/sitemap.xml` use the proposed `/edtech` canonical route; update the sitemap and canonical URL to match the final hosting path before launch.
