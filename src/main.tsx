import React, { createContext, lazy, Suspense, useContext, useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { motion, useInView, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { ArrowDown, ArrowRight, ArrowUpRight, Atom, Bot, BriefcaseBusiness, Check, ChevronDown, Code2, Cpu, Eye, Globe2, Lightbulb, Menu, MoveUpRight, PackageCheck, Pause, Play, Radio, School, Target, Users, X } from 'lucide-react';
import './styles.css';
import { contactConfig } from './config/contact';
<<<<<<< HEAD
import { FloatingTech, HeroPhoto, SiteEffects, Ticker } from './effects';
=======
>>>>>>> 02ec29d87654c87c468c9aece07749fdb13c720f
import type { KitPart } from './ArmScene';

// Load the heavier 3D scene only on the School Programs landing page that uses it.
const ArmScene = lazy(() => import('./ArmScene'));
const CollegeScene = lazy(() => import('./CollegeScene'));
const CourseScene = lazy(() => import('./CourseScene'));
const componentNotes: Record<KitPart, { label: string; parts: string; working: string }> = {
  ultrasonic: { label: 'Ultrasonic sensor', parts: 'Emits sound waves and measures their return to detect distance.', working: 'Spatial awareness: the sensor pings ahead and returns distance readings to the controller.' },
  microcontroller: { label: 'Arduino microcontroller', parts: 'The programmable brain processes inputs and runs the robot’s instructions.', working: 'Controller integration: sensor readings enter the program, which decides the next motor command.' },
  motors: { label: 'DC gear motors', parts: 'Gearing trades motor speed for torque to turn the drive wheels.', working: 'Power routing: the motor driver sends controlled voltage to each DC gear motor.' },
  wheels: { label: 'Drive wheels', parts: 'Two rubber wheels translate motor rotation into forward and turning movement.', working: 'Differential motion: changing each wheel’s speed steers the rover.' },
  chassis: { label: 'Acrylic chassis', parts: 'The laser-cut plate holds the electronics, motors, and sensor mount in alignment.', working: 'Mechanical integration: the chassis keeps the modules aligned while the wheels move.' },
  power: { label: 'Power and jumper leads', parts: 'The battery supplies energy; insulated leads route power and signals between modules.', working: 'Power routing: the battery and jumper leads connect the controller, driver, and motors.' },
  breadboard: { label: 'Breadboard', parts: 'A solderless board makes it easy to connect and change the kit’s circuit.', working: 'Signal path: the board connects sensor and control signals so the rover can respond.' },
};
type ScenePhase = 'assembled' | 'assembling' | 'exploded' | 'disassembling';
type HoverPosition = { x: number; y: number; side: 'left' | 'right' };
type SceneExperience = {
  exploded: boolean;
  phase: ScenePhase;
  activePart: KitPart | null;
  activePosition: HoverPosition | null;
  setActivePart: (part: KitPart | null, position?: HoverPosition | null) => void;
  toggleAssembly: () => void;
};
const SceneExperienceContext = createContext<SceneExperience | null>(null);
function SceneExperienceProvider({ children }: { children: React.ReactNode }) {
  const timer = useRef<number | undefined>(undefined);
  const hoverClearTimer = useRef<number | undefined>(undefined);
  const [exploded, setExploded] = useState(false);
  const [phase, setPhase] = useState<ScenePhase>('assembled');
  const [activePart, setActivePart] = useState<KitPart | null>(null);
  const [activePosition, setActivePosition] = useState<HoverPosition | null>(null);
  const reportActivePart = (part: KitPart | null, position?: HoverPosition | null) => {
    window.clearTimeout(hoverClearTimer.current);
    if (!part) { hoverClearTimer.current = window.setTimeout(() => { setActivePart(null); setActivePosition(null); }, 70); return; }
    setActivePart(part); setActivePosition(position ?? null);
  };
  useEffect(() => () => { window.clearTimeout(timer.current); window.clearTimeout(hoverClearTimer.current); }, []);
  const toggleAssembly = () => {
    const next = !exploded;
    setExploded(next); setPhase(next ? 'disassembling' : 'assembling');
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setPhase(next ? 'exploded' : 'assembled'), 1150);
  };
  return <SceneExperienceContext.Provider value={{ exploded, phase, activePart, activePosition, setActivePart: reportActivePart, toggleAssembly }}>{children}</SceneExperienceContext.Provider>;
}
function Scene({ mode }: { mode?: 'hero' | 'showcase' }) {
  const reduce = useReducedMotion();
  const experience = useContext(SceneExperienceContext);
  if (!experience) throw new Error('SceneExperienceProvider is required for interactive scenes.');
  const { exploded, phase, activePart, activePosition, setActivePart, toggleAssembly } = experience;
  const partsMode = phase === 'disassembling' || phase === 'exploded';
  const selected = activePart ? componentNotes[activePart] : null;
  const fallback = <div className="scene-loading" role="status" aria-label="Preparing the interactive robotics kit"><div className="scene-loading-orbit"><i /><b /></div><span className="scene-fallback">PREPARING THE INTERACTIVE ROVER</span></div>;
  return <div className="scene-shell" aria-label="Interactive 3D STEM DIY robotics kit rover">
    <Suspense fallback={fallback}><ArmScene mode={mode} allowMotion={!reduce} exploded={exploded} activePart={activePart} onHover={setActivePart} /></Suspense>
    <div className="scene-interaction" aria-label="Rover assembly controls">
      <div className={`scene-readout ${activePart ? 'scene-readout-muted' : ''}`} aria-live="polite" aria-atomic="true">
        <span>{partsMode ? (phase === 'disassembling' ? 'DISASSEMBLING · PARTS' : 'EXPLODED VIEW · PARTS') : (phase === 'assembling' ? 'ASSEMBLING · WORKING' : 'ASSEMBLED · WORKING')}</span>
        <strong>{selected?.label ?? (partsMode ? 'Every part, in view.' : 'A sensor-guided rover.')}</strong>
        <p>{selected ? (partsMode ? selected.parts : selected.working) : (partsMode ? 'Hover over a component to learn what it does.' : 'Two driven wheels, a microcontroller, and an ultrasonic sensor work as one system.')}</p>
      </div>
      <div className="scene-actions"><button className="scene-toggle" type="button" onClick={toggleAssembly} aria-pressed={exploded}><MoveUpRight size={14} />{exploded ? 'Reassemble kit' : 'Explode kit'}</button><span>Drag to orbit · scroll to zoom</span></div>
    </div>
    {selected && activePosition && <HoverDetail position={activePosition} label={selected.label} description={partsMode ? selected.parts : selected.working} />}
  </div>;
}
function HoverDetail({ position, label, description, tone = 'blue' }: { position: HoverPosition | null; label: string; description: string; tone?: 'blue' | 'teal' }) {
  if (!position) return null;
  return <div className={`scene-hover-detail scene-hover-detail-${tone} scene-hover-detail-side-${position.side}`} role="status" style={{ left: position.x, top: position.y }}><span>COMPONENT</span><strong>{label}</strong><p>{description}</p></div>;
}

type CourseCategory = { slug: string; title: string; description: string; icon: React.ReactNode; courses: string[] };
const courseCategories: CourseCategory[] = [
  { slug: 'artificial-intelligence-machine-learning', title: 'Artificial Intelligence & Machine Learning', description: 'Build a foundation in AI and machine learning, then explore techniques such as deep learning, computer vision, language processing, generative AI, and practical AI application development.', icon: <Atom />, courses: ['Artificial Intelligence Fundamentals', 'Machine Learning Using Python', 'Deep Learning Fundamentals', 'Computer Vision', 'Natural Language Processing', 'Generative AI', 'AI Application Development'] },
  { slug: 'robotics', title: 'Robotics', description: 'Explore how robotic systems are designed, assembled, programmed, and tested, from foundational concepts to mobile robots and guided project development.', icon: <Bot />, courses: ['Robotics Fundamentals', 'Arduino Robotics', 'ESP32 Robotics', 'Mobile Robot Development', 'Robotic Arm Development', 'Sensor-Based Robotics', 'Robotics Project Development'] },
  { slug: 'embedded-systems', title: 'Embedded Systems', description: 'Learn how microcontrollers, firmware, sensors, and connected development boards work together inside electronic products and control systems.', icon: <Cpu />, courses: ['Embedded Systems Fundamentals', 'Embedded C Programming', 'Arduino Programming', 'ESP32 Programming', 'Raspberry Pi Pico', 'Microcontroller Programming', 'Embedded Product Development'] },
  { slug: 'internet-of-things', title: 'Internet of Things (IoT)', description: 'Connect devices and sensors to collect, communicate, and use information in monitoring, automation, smart home, agriculture, and industrial applications.', icon: <Radio />, courses: ['IoT Fundamentals', 'ESP32-Based IoT Development', 'Sensor Monitoring Systems', 'Smart Home Automation', 'Smart Agriculture Systems', 'MQTT and IoT Communication', 'Industrial IoT Fundamentals'] },
  { slug: 'programming-software-development', title: 'Programming & Software Development', description: 'Develop programming fundamentals and progress toward data structures, web technologies, application development, and complete front-end, back-end, or full-stack projects.', icon: <Code2 />, courses: ['C Programming', 'C++ Programming', 'Python Programming', 'Java Programming', 'Data Structures and Algorithms', 'HTML, CSS and JavaScript', 'Front-End Development', 'Back-End Development', 'Full Stack Web Development', 'Application Development'] },
  { slug: 'software-testing', title: 'Software Testing', description: 'Learn how software quality is checked across manual, automated, API, web, mobile, and performance testing workflows.', icon: <Check />, courses: ['Software Testing Fundamentals', 'Manual Testing', 'Automation Testing', 'Selenium Testing', 'API Testing Using Postman', 'Web Application Testing', 'Mobile Application Testing', 'Performance Testing', 'Software Quality Assurance'] },
  { slug: 'pcb-design-electronics', title: 'PCB Design & Electronics', description: 'Move from electronics fundamentals and circuit analysis to schematic capture, PCB layout, prototyping, testing, and embedded product development.', icon: <Cpu />, courses: ['Electronics Fundamentals', 'Circuit Design', 'Electronic Components and Circuit Analysis', 'PCB Design Fundamentals', 'Schematic Design', 'PCB Layout Using KiCad', 'PCB Design Using EasyEDA', 'PCB Prototyping and Testing', 'Embedded PCB Product Development'] },
  { slug: 'electric-vehicle-technology', title: 'Electric Vehicle Technology', description: 'Explore electric vehicle architecture, propulsion, power electronics, charging, and the systems used in modern EV applications.', icon: <MoveUpRight />, courses: ['Electric Vehicle Fundamentals', 'EV Architecture', 'Electric Motors and Controllers', 'Power Electronics', 'EV Charging Technology', 'EV Battery Fundamentals', 'EV Systems and Applications'] },
  { slug: 'battery-management-systems', title: 'Battery Management Systems (BMS)', description: 'Understand lithium-ion batteries and the monitoring, protection, safety, and performance concepts used in battery management systems.', icon: <PackageCheck />, courses: ['Battery Fundamentals', 'Lithium-Ion Battery Technology', 'BMS Fundamentals', 'BMS Architecture', 'Battery Monitoring Systems', 'Battery Protection and Safety', 'Battery Testing and Performance'] },
  { slug: 'automation', title: 'Automation', description: 'Study the building blocks of automated systems, including PLCs, sensors, actuators, control systems, and industrial applications.', icon: <Radio />, courses: ['Automation Fundamentals', 'Industrial Automation', 'PLC Fundamentals', 'Sensors and Actuators', 'Control Systems', 'Motor Control and Automation', 'Industrial Automation Applications'] },
  { slug: 'industry-4-0', title: 'Industry 4.0', description: 'Explore connected manufacturing systems and the technologies behind smart factories, industrial IoT, digital twins, and predictive maintenance.', icon: <Globe2 />, courses: ['Industry 4.0 Fundamentals', 'Industrial IoT', 'Smart Manufacturing', 'Smart Factory Systems', 'Digital Twin Fundamentals', 'Predictive Maintenance', 'Connected Industrial Systems'] },
];
type ProgramSection = { title: string; text: string; items: { title: string; detail: string }[] };
type SchoolProgram = { slug: string; title: string; tagline: string; description: string; icon: React.ReactNode; audience: string; format: string; sections: ProgramSection[]; outcomes: string[] };
const schoolPrograms: SchoolProgram[] = [
  { slug: 'ai-robotics-bootcamp', title: 'AI + Robotics Bootcamp', tagline: 'Explore AI. Build Robots. Shape the Future.', description: 'An interactive, hands-on introduction to Artificial Intelligence and robotics. Students explore how AI appears in everyday life, assemble robot kits, test sensors and motors, and learn basic coding logic through guided projects.', icon: <Bot />, audience: 'School students · Classes 5–10 · Beginners welcome', format: '1-day, 2-day, or 3-day formats', sections: [
    { title: 'A practical introduction to AI and robotics', text: 'This bootcamp introduces Artificial Intelligence through examples that students encounter in everyday life, such as smart devices, voice assistants, recommendation systems, and autonomous movement. Learners then see how a robot converts information from sensors into decisions through a simple input, process, and output cycle. Instead of learning theory alone, students assemble a kit, connect essential components, observe how motors and sensors work, and test basic programs. Each activity helps them understand how hardware, software, and logical instructions come together to create an intelligent and useful system.', items: [{ title: 'Explore AI', detail: 'Discuss everyday applications, emerging technologies, and how AI is used across different industries.' }, { title: 'Build a robot', detail: 'Assemble a two-wheel kit, connect components, and test motors, sensors, and movement.' }, { title: 'Understand the logic', detail: 'Explore input, process, and output, and how sensor readings can guide a robot’s actions.' }] },
    { title: 'Choose the learning duration', text: 'The selected activities and projects are adapted to the available time while keeping hands-on kit work in every format.', items: [{ title: '1 day', detail: 'A focused introduction to AI and robotics, with kit exploration, robot assembly, and selected practical activities.' }, { title: '2 days', detail: 'More time for AI applications, assembly, motor movement, sensors, and selected working projects.' }, { title: '3 days', detail: 'A broader experience with AI awareness, robotics fundamentals, sensor integration, basic coding logic, and multiple project builds.' }] },
    { title: 'Example robotics projects', text: 'Examples for the full program include the following. The actual selection depends on the chosen duration and student progress.', items: [{ title: 'Ultrasonic obstacle-avoiding robot', detail: 'Use distance readings to detect an obstacle and change the robot’s movement.' }, { title: 'Ultrasonic object-following robot', detail: 'Explore how a robot can respond to the changing distance of an object.' }, { title: 'IR obstacle-avoiding robot', detail: 'Use infrared sensing as an input for basic movement decisions.' }, { title: 'IR object-following robot', detail: 'Build and test a simple robot that responds to infrared signals.' }] },
  ], outcomes: ['Recognize common robotics components and explain their roles.', 'Gain guided experience assembling a robotic kit.', 'Explore sensors, movement, and introductory automation.', 'Understand basic coding logic and decision-making.', 'Build, test, and explain selected working robotics projects.', 'Develop curiosity, creativity, and problem-solving confidence.'] },
  { slug: 'ai-robotics-lab', title: 'AI + Robotics Lab', tagline: 'Transforming Education Through Hands-on Learning.', description: 'A dedicated technology-learning environment where students explore AI, robotics, electronics, programming, IoT, and 3D printing through structured, project-based activities.', icon: <Cpu />, audience: 'School students · Classes 5–9', format: 'Three configurable lab plans', sections: [
    { title: 'A structured path from fundamentals to advanced concepts', text: 'Students use robotics kits, sensors, microcontrollers, demonstration robots, and 3D printing facilities to design, assemble, program, test, and improve working models.', items: [{ title: 'Robotics and electronics', detail: 'Explore components, circuits, sensors, motors, and practical assembly.' }, { title: 'Programming and IoT', detail: 'Progress from Arduino UNO fundamentals toward ESP32, connected devices, and automation.' }, { title: 'Design and fabrication', detail: 'Introduce 3D design and understand how digital models become physical objects.' }] },
    { title: 'Choose a lab configuration', text: 'Each plan builds on a different set of platforms and learning resources. Printer models are listed as specified in the program brief.', items: [{ title: 'Silver · Beginner', detail: 'Arduino UNO student kits, essential components, two-wheel robots, motor and sensor basics, introductory projects, and 3D design. Printer: Anycubic Kobra 2 Neo.' }, { title: 'Gold · IoT', detail: 'Arduino UNO and ESP32, additional sensors, four-wheel models, wireless connectivity, and IoT projects. Printer: FLASHFORGE AD5X Multi-Color & Material 3D Printer with IFS.' }, { title: 'Platinum · Advanced', detail: 'Arduino UNO, ESP32, Arduino Nano, two-, four-, and six-wheel platforms, Raspberry Pi demonstrations, and advanced project exploration. Printer: Bambu Lab P2S-Combo.' }] },
  ], outcomes: ['Understand robotics, electronics, sensors, and microcontrollers.', 'Build programming and logical-thinking skills through practical work.', 'Explore connected devices, wireless communication, and automation.', 'Design, build, test, and improve technology projects.', 'Develop teamwork, problem-solving, and presentation skills.'] },
  { slug: 'school-expo-projects', title: 'School Expo Projects', tagline: 'Imagine. Create. Build. Present.', description: 'Turn school exhibition and science-expo preparation into a guided learning experience. Students develop, test, understand, and confidently present their own working models.', icon: <Lightbulb />, audience: 'Primary and secondary students · School project groups', format: 'Project activities planned around the school event', sections: [
    { title: 'Projects across five areas', text: 'Project ideas are selected to suit the exhibition theme, class levels, and student understanding.', items: [{ title: 'Robotics', detail: 'Obstacle-avoiding, line-following, remote-controlled, fire-fighting, and farming robots.' }, { title: 'Science', detail: 'Hydraulic bridges, water purification, renewable energy, rainwater harvesting, and other working demonstrations.' }, { title: 'Electronics and technology', detail: 'Automatic lighting, smart dustbins, rain detection, fire and gas alerts, and distance measurement.' }, { title: 'IoT and automation', detail: 'Soil, air-quality, water-level, and agriculture monitoring; smart-home demonstrations.' }, { title: 'Engineering models', detail: 'Hydraulic lifts, earthquake-resistant buildings, smart cities, and traffic-management models.' }] },
    { title: 'From idea to presentation', text: 'Stackenzo supports the project process so students can explain what they made and how it works.', items: [{ title: 'Select', detail: 'Discuss the exhibition theme, age groups, participant numbers, and project requirements.' }, { title: 'Develop', detail: 'Choose suitable ideas, arrange materials, and guide students through practical project sessions.' }, { title: 'Test and present', detail: 'Improve the models and help students explain working principles and real-world uses.' }] },
  ], outcomes: ['Apply classroom learning to a practical project.', 'Build and test a working model with guidance.', 'Understand components, sensors, and mechanisms.', 'Strengthen teamwork, creativity, and problem-solving.', 'Present and explain a project with confidence.'] },
  { slug: 'integrated-stem-lab', title: 'Integrated STEM Lab', tagline: 'Learn by Exploring. Understand by Doing.', description: 'Connect Science, Technology, Engineering, and Mathematics through experiments, demonstrations, model building, and practical learning activities for school students.', icon: <Atom />, audience: 'School students · Activities adapted by grade and learning level', format: 'School lab environment · Approximately 15 practical workstations', sections: [
    { title: 'Four subjects, explored together', text: 'The lab helps students see how classroom concepts connect with one another and with everyday applications.', items: [{ title: 'Science', detail: 'Observe scientific principles through experiments, demonstrations, and discovery.' }, { title: 'Technology', detail: 'Explore electronics, circuits, sensors, robotics, and everyday technologies.' }, { title: 'Engineering', detail: 'Build structures, mechanisms, simple machines, and working prototypes.' }, { title: 'Mathematics', detail: 'Apply measurement, calculation, geometry, and patterns in practical activities.' }] },
    { title: 'A practical learning environment', text: 'Students move step by step through age-appropriate activities rather than starting with advanced engineering concepts.', items: [{ title: 'Robotics and automation', detail: 'Explore motors, wheels, sensors, robot movement, and introductory programming logic.' }, { title: 'IoT and connected devices', detail: 'Understand how sensors and connected systems gather information and respond.' }, { title: 'Prototyping', detail: 'Introduce design and 3D printing as ways to turn ideas into physical models.' }] },
  ], outcomes: ['Connect school subjects with real-world applications.', 'Explore science through observation and experimentation.', 'Build simple circuits, structures, and robotic models.', 'Apply mathematics through measurement and model construction.', 'Develop curiosity, creativity, and practical problem-solving.'] },
  { slug: 'teacher-development-programs', title: 'Teacher Development Programs', tagline: 'Empower Teachers. Inspire Students. Shape the Future.', description: 'Help teachers understand emerging technologies, gain practical exposure, and develop age-appropriate ideas they can bring into classroom teaching.', icon: <School />, audience: 'Teachers, STEM instructors, coordinators, and school leaders', format: 'Training shaped around school needs and selected technology areas', sections: [
    { title: 'Technology areas for educators', text: 'Sessions pair accessible explanations with demonstrations and guided practical exploration.', items: [{ title: 'AI and digital tools', detail: 'Explore everyday AI, education use cases, and tools that can support lesson preparation.' }, { title: 'Robotics and automation', detail: 'Understand components, sensors, movement, control, and school-level robotics activities.' }, { title: 'IoT and electronics', detail: 'Explore connected devices, sensors, Arduino platforms, circuits, inputs, and outputs.' }, { title: '3D design and printing', detail: 'Learn basic modelling ideas and how a 3D printer turns designs into objects.' }, { title: 'STEM and project learning', detail: 'Connect academic concepts with practical activities and age-appropriate projects.' }] },
    { title: 'From technology exposure to classroom use', text: 'The program is adaptable to teachers’ starting knowledge and the school’s goals. Its aim is to support confident teaching, not to turn teachers into engineers.', items: [{ title: 'Understand', detail: 'Identify training needs and introduce selected technologies through simple explanations.' }, { title: 'Explore', detail: 'Take part in guided demonstrations, practical activities, and project exploration.' }, { title: 'Apply', detail: 'Find ways to connect technology with existing subjects and classroom lessons.' }] },
  ], outcomes: ['Gain practical familiarity with emerging technologies.', 'Identify suitable activities for different student levels.', 'Connect technology concepts with classroom subjects.', 'Build confidence explaining basic technology concepts.', 'Encourage experiential and project-based learning.'] },
  { slug: 'technology-awareness-program', title: 'Technology Awareness Program', tagline: 'Discover Technology. Understand How It Works. Explore the Future.', description: 'Interactive sessions that help students understand the technologies they use today and the innovations shaping tomorrow—at an age-appropriate, foundational level.', icon: <Radio />, audience: 'Upper-primary, middle, and secondary students', format: 'One-day, multi-day, or a series of sessions', sections: [
    { title: 'Explore technology through five questions', text: 'Students learn more than technology names: they explore basic working principles, real-world uses, benefits, limitations, and future possibilities.', items: [{ title: 'What is it?', detail: 'Understand the basic idea in accessible language.' }, { title: 'How does it work?', detail: 'Explore key principles through examples and demonstrations.' }, { title: 'Where is it used?', detail: 'Connect technology with daily life, education, and industry.' }, { title: 'What can it do—and not do?', detail: 'Discuss useful applications, limitations, safety, and responsible use.' }, { title: 'What may come next?', detail: 'Consider how technology could develop and influence society.' }] },
    { title: 'Technology topics', text: 'Topics are chosen and adapted for students’ ages, interests, and prior knowledge.', items: [{ title: 'Everyday technologies', detail: 'Internet and digital tools, smartphones, GPS and satellites, renewable energy, and cybersecurity.' }, { title: 'Emerging technologies', detail: 'Artificial intelligence, robotics, IoT, augmented and virtual reality, drones, and autonomous systems.' }, { title: 'Future-facing ideas', detail: '3D design and printing, quantum computing, biotechnology, and future healthcare.' }] },
  ], outcomes: ['Explain basic ideas behind the technologies explored.', 'Describe selected working principles and real-world uses.', 'Recognize benefits, limitations, and responsible-use considerations.', 'Connect technology to everyday life and future developments.', 'Ask questions and explain their learning in their own words.'] },
];
const collegePrograms: SchoolProgram[] = [
  { slug: 'technology-awareness-programs', title: 'Technology Awareness Programs', tagline: 'Explore Technologies. Understand Innovations. Prepare for the Future.', description: 'A broad introduction to current and emerging technologies for college students, faculty, and academic teams. Participants explore how technologies work, where they are used, how they connect across industries, and what opportunities they create through explanations, examples, demonstrations, and discussion.', icon: <Radio />, audience: 'Engineering and diploma students · Faculty · Research scholars · Academic staff', format: 'One-day, two-day, three-day, or customized multi-day programs', sections: [
    { title: 'Explore twenty technology domains', text: 'Select areas that suit your departments, student interests, and institutional goals.', items: [{ title: 'AI and intelligent systems', detail: 'AI, machine learning, deep learning, generative AI, language models, agents, computer vision, and responsible AI.' }, { title: 'Robotics and connected devices', detail: 'Industrial and mobile robotics, automation, IoT, smart cities, connected healthcare, and wearables.' }, { title: 'Embedded systems and electronics', detail: 'Microcontrollers, Arduino, ESP32, Raspberry Pi, sensors, actuators, firmware, and product development.' }, { title: 'Mobility and energy', detail: 'Electric vehicles, batteries, charging, autonomous vehicles, solar, wind, hydrogen, and smart grids.' }, { title: 'Software and data', detail: 'Web and mobile development, APIs, databases, data science, analytics, visualization, and predictive systems.' }, { title: 'Cloud and digital safety', detail: 'Cloud platforms, DevOps, containers, cybersecurity, privacy, digital forensics, and secure systems.' }, { title: 'Web and immersive technologies', detail: 'Blockchain, Web3, augmented and virtual reality, digital simulation, and immersive learning.' }, { title: 'Aerospace and manufacturing', detail: 'Drones, satellites, space systems, 3D printing, CAD/CAM, CNC, laser cutting, and rapid prototyping.' }, { title: 'Industry and communications', detail: 'Industry 4.0/5.0, digital twins, smart factories, 5G/6G, wireless networks, and industrial connectivity.' }, { title: 'Frontier technologies', detail: 'Semiconductors, VLSI, biotechnology, healthcare technology, quantum computing, nanotechnology, and future systems.' }] },
    { title: 'A guided awareness experience', text: 'Sessions can combine concept explanation, demonstrations, real-world use cases, technology showcases, career pathways, and discussion of benefits and limitations.', items: [{ title: 'Understand', detail: 'Explore what a selected technology is and the basic principles behind it.' }, { title: 'See it in context', detail: 'Connect the technology to applications in industry, business, research, and everyday life.' }, { title: 'Explore what is next', detail: 'Discuss challenges, future developments, and related career opportunities.' }] },
  ], outcomes: ['Identify existing and emerging technologies.', 'Explain basic working principles of selected technologies.', 'Recognize industry applications and interdisciplinary connections.', 'Understand benefits, limitations, and practical challenges.', 'Explore career trends and future developments.', 'Identify relevant technologies for academic projects and research.'] },
  { slug: 'hackathons', title: 'Stackenzo Hackathons', tagline: 'Innovation. Collaboration. Problem Solving. Building the Future.', description: 'Innovation-focused events where students identify real-world problems, generate ideas, design and develop solutions, test their work, and present what they built. Challenges can be technical, interdisciplinary, or socially focused.', icon: <Lightbulb />, audience: 'Engineering, diploma, degree, postgraduate, and interdisciplinary student teams', format: 'One-day, two-day, three-day, or extended hackathons', sections: [
    { title: 'Choose a challenge type', text: 'The event theme can focus on one technology area or invite participants to choose their own problem and approach.', items: [{ title: 'Hardware and software', detail: 'Hardware, software, or integrated challenges involving IoT, robotics, automation, and connected products.' }, { title: 'AI and data', detail: 'Artificial intelligence, machine learning, computer vision, data science, analytics, and visualization.' }, { title: 'Social and open innovation', detail: 'Challenges in education, healthcare, agriculture, environment, public safety, or open problem solving.' }, { title: 'Domain and interdisciplinary', detail: 'Branch-specific or cross-discipline teams combine perspectives to address a shared challenge.' }] },
    { title: 'From problem to presentation', text: 'Every event gives participants a structured opportunity to move through the complete innovation process.', items: [{ title: 'Identify and ideate', detail: 'Understand the challenge, identify the underlying problem, and brainstorm solution options.' }, { title: 'Design and develop', detail: 'Select an approach and build a suitable hardware, software, or integrated solution.' }, { title: 'Test and present', detail: 'Improve the work, demonstrate the result, and explain the idea and development process.' }] },
    { title: 'Flexible event formats', text: 'Event activities and development expectations are adapted to the duration and challenge.', items: [{ title: 'One day', detail: 'A focused challenge, ideation session, and initial solution or prototype.' }, { title: 'Two or three days', detail: 'Team development, implementation, testing, improvement, and final presentations.' }, { title: 'Extended event', detail: 'Longer development for advanced, interdisciplinary, or comprehensive challenges.' }] },
  ], outcomes: ['Practice creative thinking and real-world problem analysis.', 'Build technical and non-technical solutions collaboratively.', 'Gain experience in planning, time management, and implementation.', 'Test, improve, and demonstrate a solution.', 'Strengthen communication and presentation skills.'] },
  { slug: 'btech-internship-programs', title: 'B.Tech Internship Programs', tagline: 'Learn. Design. Develop. Build Your Technical Future.', description: 'Industry-oriented internships that give engineering students practical experience with modern technologies, hardware, development boards, software tools, and real-world engineering projects. Technical depth and project complexity are planned around the selected domain and duration.', icon: <Cpu />, audience: 'Pre-final- and final-year B.Tech students across relevant engineering branches', format: '3-month or 6-month internships', sections: [
    { title: 'Internship domains and project tracks', text: 'Choose an internship domain that fits your engineering branch, technical interests, and career goals.', items: [{ title: 'Embedded systems and robotics', detail: 'Arduino, ESP32, Raspberry Pi Pico, sensors, motors, firmware, mobile robots, and autonomous functions.' }, { title: 'IoT and connected products', detail: 'Sensor monitoring, MQTT, cloud platforms, dashboards, connected systems, and AI + IoT applications.' }, { title: 'AI, ML, and vision', detail: 'Python, machine learning, computer vision, generative AI, RAG, edge AI, TinyML, and AI-based robotics.' }, { title: 'Electronics and product design', detail: 'PCB design, embedded PCB development, circuit design, prototyping, and product testing.' }, { title: 'Software and web platforms', detail: 'Python, full-stack development, IoT platforms, APIs, testing, and application quality.' }, { title: 'Data, cloud, and security', detail: 'Data science, analytics, predictive models, cloud, DevOps, cybersecurity, and authorized testing.' }, { title: 'Industry and smart systems', detail: 'Industrial IoT, smart factories, predictive maintenance, embedded products, and robotics product development.' }] },
    { title: 'Build a practical engineering project', text: 'Interns apply technical concepts through guided development and testing, rather than only studying the underlying theory.', items: [{ title: '3 months', detail: 'A structured technical internship focused on technology fundamentals, practical experience, and a functional technical project.' }, { title: '6 months', detail: 'An extended internship for deeper learning, advanced implementation, system integration, testing, and comprehensive project development.' }, { title: 'Learn through delivery', detail: 'Plan, design, develop, troubleshoot, document, and demonstrate a project in the selected area.' }] },
  ], outcomes: ['Gain practical exposure to modern engineering technologies.', 'Use relevant hardware, software tools, and development platforms.', 'Develop and integrate technical projects.', 'Strengthen troubleshooting, testing, and technical problem-solving.', 'Build documentation, teamwork, and demonstration experience.', 'Receive a completion certificate subject to program requirements.'] },
<<<<<<< HEAD
  { slug: 'industry-oriented-technical-workshops', title: 'Industry-Oriented Technical Workshops', tagline: 'Learn. Build. Inspire.', description: 'Technical workshops that connect academic knowledge with practical skills and industry-oriented applications. Students work through structured learning, live demonstrations, guided lab activities, and mini-project development using relevant tools and platforms.', icon: <Code2 />, audience: 'II, III, and IV year engineering students · Engineering colleges and universities', format: 'One-day, two-day, three-day, or five-day workshops', sections: [
=======
  { slug: 'industry-oriented-technical-workshops', title: 'Industry-Oriented Technical Workshops', tagline: 'Learn. Build. Innovate.', description: 'Technical workshops that connect academic knowledge with practical skills and industry-oriented applications. Students work through structured learning, live demonstrations, guided lab activities, and mini-project development using relevant tools and platforms.', icon: <Code2 />, audience: 'II, III, and IV year engineering students · Engineering colleges and universities', format: 'One-day, two-day, three-day, or five-day workshops', sections: [
>>>>>>> 02ec29d87654c87c468c9aece07749fdb13c720f
    { title: 'Choose from twelve technical domains', text: 'Workshop content is selected for the institution, department, student year, technical background, and available duration.', items: [{ title: 'Embedded systems and IoT', detail: 'Embedded C, Arduino, ESP32, Raspberry Pi Pico, sensors, MQTT, Node-RED, Blynk, Firebase, and IIoT.' }, { title: 'Robotics', detail: 'Mobile and sensor-based robotics, Wi-Fi/Bluetooth control, industrial robotics, robotic arms, and AI robotics.' }, { title: 'AI and machine learning', detail: 'Python, machine learning, deep learning, computer vision, NLP, generative AI, agents, and RAG.' }, { title: 'Data science and analytics', detail: 'Python, Pandas, NumPy, SQL, visualization, predictive analytics, and Power BI.' }, { title: 'Electronics and PCB', detail: 'Schematic and PCB design, KiCad, EasyEDA, fabrication, assembly, testing, and troubleshooting.' }, { title: 'Software and testing', detail: 'Python, C/C++, Java, full stack development, APIs, databases, Git, Selenium, Postman, and QA.' }, { title: 'Cloud and cybersecurity', detail: 'Cloud platforms, deployment, Docker, Kubernetes, security, ethical hacking, and secure coding.' }, { title: 'Industry and product development', detail: 'Industry 4.0, automation, smart manufacturing, digital twins, edge AI, TinyML, and prototype-to-product.' }] },
    { title: 'Practical workshop formats', text: 'Each format combines technical foundations with guided activities at a level suited to the selected topic.', items: [{ title: 'One day', detail: 'Technology introduction, core concepts, demonstrations, and selected practical activities.' }, { title: 'Two or three days', detail: 'Guided lab implementation with mini-project or application development.' }, { title: 'Five days', detail: 'Intensive hands-on learning covering fundamentals, tools, implementation, and a working project.' }] },
  ], outcomes: ['Understand fundamentals of the selected technology.', 'Strengthen technical knowledge beyond classroom theory.', 'Use relevant hardware, software tools, and platforms.', 'Apply concepts through guided implementation and mini-projects.', 'Develop technical problem-solving and analytical skills.', 'Build confidence in practical implementation and communication.'] },
  { slug: 'faculty-development-programs', title: 'Faculty Development Programs (FDP)', tagline: 'Strengthen Technical Practice. Inspire Future Engineers.', description: 'A provisional program outline for college faculty development. Faculty can explore selected technology domains through structured technical learning, practical demonstrations, guided implementation, and discussion of ways to connect new tools with teaching, projects, and research.', icon: <School />, audience: 'Engineering faculty · Department coordinators · Academic and technical staff', format: 'Customized to institutional needs and selected technology areas', sections: [
    { title: 'Technology areas for faculty', text: 'Choose areas that align with academic departments, current teaching needs, or faculty development goals.', items: [{ title: 'Emerging technologies', detail: 'AI and machine learning, generative AI, robotics, IoT, embedded systems, data science, and cybersecurity.' }, { title: 'Engineering tools and platforms', detail: 'Microcontrollers, software development, cloud tools, PCB design, automation, and rapid prototyping.' }, { title: 'Practical applications', detail: 'Explore demonstrations, guided exercises, engineering use cases, and potential project directions.' }] },
    { title: 'From exposure to application', text: 'A flexible outline to help faculty build familiarity with selected technologies and explore how they could support academic practice.', items: [{ title: 'Understand', detail: 'Review foundational concepts, current tools, and relevant applications in the selected domain.' }, { title: 'Explore', detail: 'Take part in demonstrations, guided practical activities, and technical discussion.' }, { title: 'Apply', detail: 'Consider connections to coursework, student projects, laboratory activities, or research interests.' }] },
  ], outcomes: ['Build familiarity with selected current technologies.', 'Explore relevant tools, platforms, and applications.', 'Gain guided practical exposure in the chosen area.', 'Identify possible connections to teaching, student projects, or research.', 'Discuss further training needs with the institution.'] },
];
const schoolProgramImages: Record<string, { image: string; alt: string }> = {
  'ai-robotics-bootcamp': { image: 'photo-1485827404703-89b55fcc595e', alt: 'A small robot representing hands-on AI and robotics learning' },
  'ai-robotics-lab': { image: 'photo-1581091226825-a6a2a5aee158', alt: 'Learner working with electronics in a technology lab' },
  'school-expo-projects': { image: 'photo-1509062522246-3755977927d7', alt: 'Students collaborating on a school project' },
  'integrated-stem-lab': { image: 'photo-1581092160562-40aa08e78837', alt: 'Students building a practical STEM project together' },
  'teacher-development-programs': { image: 'photo-1573496359142-b8d87734a5a2', alt: 'Educator preparing for a technology learning session' },
  'technology-awareness-program': { image: 'photo-1531482615713-2afd69097998', alt: 'A group taking part in a collaborative technology workshop' },
};
const collegeProgramImages: Record<string, { image: string; alt: string }> = {
  'technology-awareness-programs': { image: 'photo-1523580494863-6f3031224c94', alt: 'College learners taking part in a technology learning session' },
  hackathons: { image: 'photo-1531482615713-2afd69097998', alt: 'A team collaborating to develop ideas during a hackathon' },
  'btech-internship-programs': { image: 'photo-1581092335397-9583eb92d232', alt: 'Engineering intern working with technical equipment' },
  'industry-oriented-technical-workshops': { image: 'photo-1581092160562-40aa08e78837', alt: 'Students working hands-on with engineering technology' },
  'faculty-development-programs': { image: 'photo-1573496359142-b8d87734a5a2', alt: 'Faculty member preparing a technology learning session' },
};
type ProgramField = { name: string; label: string; kind?: 'text' | 'email' | 'tel' | 'select' | 'textarea'; options?: string[]; optional?: boolean; wide?: boolean; placeholder?: string; defaultValue?: string };
type ProgramPageContent = { comparison: [string, string][]; audience: string[]; gallery: string[]; enquiryTitle: string; enquiryText: string; submitLabel: string; fields: ProgramField[]; partnerText: string; provisional?: boolean };
const commonFields: ProgramField[] = [
  { name: 'school', label: 'School / institution name', placeholder: 'Your school or institution' },
  { name: 'location', label: 'City / district', placeholder: 'City or district' },
  { name: 'contact', label: 'Contact person', placeholder: 'Full name' },
  { name: 'designation', label: 'Designation', kind: 'select', options: ['Principal', 'Correspondent', 'Teacher', 'Coordinator', 'School management', 'Other'] },
  { name: 'mobile', label: 'Mobile number', kind: 'tel', placeholder: '+91 …' },
  { name: 'email', label: 'Email address', kind: 'email', placeholder: 'you@school.edu' },
];
const programPageContent: Record<string, ProgramPageContent> = {
  'ai-robotics-bootcamp': {
    comparison: [['Mostly theory, textbooks, and classroom discussion', 'Learn through activities, experiments, and real-world demonstrations'], ['Limited access to robotics parts; students often observe', 'Students handle kits, assemble, connect, test, and operate robots'], ['Concepts stay separate from building', 'Creativity, experimentation, and problem-solving are part of each build']],
    audience: ['Classes 5–10; beginners welcome, with no prior coding or robotics required.', 'Government and private schools introducing practical technology learning.', 'Students curious about AI, robotics, and future technologies.'],
    gallery: ['AI in everyday life', 'Students exploring kit components', 'Robot assembly and movement', 'Sensor challenges and robot demos'], enquiryTitle: 'Bring AI + Robotics to your school', enquiryText: 'Tell us about your students and choose a bootcamp duration. Every format includes hands-on robotics kit experience.', submitLabel: 'Enquire now', partnerText: 'We work with schools and educational institutions to make practical technology learning accessible to students.',
    fields: [...commonFields, { name: 'classes', label: 'Interested classes', kind: 'select', options: ['Classes 5–6', 'Classes 7–8', 'Classes 9–10', 'Multiple class groups'] }, { name: 'students', label: 'Approximate number of students', kind: 'text', placeholder: 'e.g. 40' }, { name: 'duration', label: 'Preferred duration', kind: 'select', options: ['1 day', '2 days', '3 days', 'Discuss with us'] }, { name: 'requirements', label: 'Additional requirements', kind: 'textarea', optional: true, wide: true }],
  },
  'ai-robotics-lab': {
    comparison: [['Textbook explanations and diagrams; few electronics to explore', 'Project-based work with kits, sensors, circuits, and microcontrollers'], ['Students mainly observe how technology works', 'Students assemble, program, operate, and test working models'], ['Few chances to design and improve a model', 'Structured plans progress from foundational robotics to IoT and advanced exploration']],
    audience: ['Classes 5–9, with activities adapted to grade, experience, and the selected lab plan.', 'Government, private, CBSE, State Board, and other educational institutions.', 'Schools looking for a structured technology lab with practical workstations.'],
    gallery: ['AI + Robotics Lab environment', 'Arduino, ESP32, and sensor activities', 'Robotic platforms and demonstrations', '3D design, printing, and student projects'], enquiryTitle: 'Plan a technology lab for your school', enquiryText: 'Share your school’s goals, space, and preferred lab configuration. The team can help discuss the next steps.', submitLabel: 'Request a consultation', partnerText: 'We collaborate with educational institutions to create practical learning environments for robotics, electronics, IoT, and 3D printing.',
    fields: [...commonFields, { name: 'classes', label: 'Classes / grade levels', kind: 'text', placeholder: 'e.g. Classes 5–9' }, { name: 'students', label: 'Approximate student strength', kind: 'text', placeholder: 'e.g. 120' }, { name: 'plan', label: 'Lab plan', kind: 'select', options: ['Silver · Beginner', 'Gold · IoT', 'Platinum · Advanced', 'Need guidance'] }, { name: 'space', label: 'Available laboratory space', kind: 'text', optional: true, placeholder: 'Optional' }, { name: 'requirements', label: 'Other requirements', kind: 'textarea', optional: true, wide: true }],
  },
  'school-expo-projects': {
    comparison: [['Project ideas may be chosen without enough technical guidance', 'Projects are selected for the theme, class level, and student understanding'], ['Ready-made models can leave students unsure how they work', 'Students build, test, understand, and explain their models'], ['The focus can be simply completing a display', 'The process includes presentation, teamwork, and improvement']],
    audience: ['Schools planning annual science fairs, robotics exhibitions, or inter-school project competitions.', 'Primary and secondary students working in project groups.', 'Institutions seeking support with project ideas, materials, development, or student guidance.'],
    gallery: ['Robotics and working models', 'Science experiments and demonstrations', 'Electronics, IoT, and automation', 'Students testing and presenting projects'], enquiryTitle: 'Prepare for your next school expo', enquiryText: 'Tell us the exhibition date, student groups, and the type of project support you need.', submitLabel: 'Enquire now', partnerText: 'We support schools with project development activities, exhibitions, and practical student learning.',
    fields: [...commonFields, { name: 'classes', label: 'Classes / grade levels', kind: 'text', placeholder: 'Participating classes' }, { name: 'students', label: 'Approximate participants', kind: 'text', placeholder: 'e.g. 25' }, { name: 'date', label: 'Exhibition date', kind: 'text', optional: true, placeholder: 'If available' }, { name: 'projectType', label: 'Project interests', kind: 'select', options: ['Robotics', 'Science', 'Electronics', 'IoT and automation', 'Engineering models', 'Complete expo support'] }, { name: 'support', label: 'Support required', kind: 'select', options: ['Project ideas and selection', 'Materials and components', 'On-site project sessions', 'Student guidance and training', 'Complete exhibition preparation'] }, { name: 'requirements', label: 'Additional requirements', kind: 'textarea', optional: true, wide: true }],
  },
  'integrated-stem-lab': {
    comparison: [['Science, technology, engineering, and math are often studied separately', 'Students see how STEM subjects connect through practical activities'], ['Technology and engineering stay in diagrams and explanations', 'Learners experiment with electronics, robotics, structures, and prototypes'], ['Limited opportunity to apply classroom concepts', 'Measurement, calculation, observation, and testing happen through projects']],
    audience: ['Schools introducing structured, grade-appropriate STEM education.', 'Students who want to explore beyond textbooks through experiments and models.', 'Institutions connecting science, maths, robotics, electronics, IoT, and engineering.'],
    gallery: ['Integrated STEM lab activities', 'Science experiments and circuits', 'Robotics, IoT, and engineering models', 'Prototyping and 3D printing'], enquiryTitle: 'Bring practical STEM learning to your school', enquiryText: 'Share the grades, space, and learning resources you have in mind. Lab activities can be structured progressively for different levels.', submitLabel: 'Request a consultation', partnerText: 'We collaborate with schools to connect classroom concepts with hands-on STEM experiences.',
    fields: [...commonFields, { name: 'classes', label: 'Classes / grade levels', kind: 'text', placeholder: 'e.g. Classes 5–9' }, { name: 'students', label: 'Approximate student strength', kind: 'text', placeholder: 'e.g. 100' }, { name: 'space', label: 'Available laboratory space', kind: 'text', optional: true, placeholder: 'Optional' }, { name: 'support', label: 'What are you looking for?', kind: 'select', options: ['Complete STEM lab setup', 'Equipment and learning resources', 'Curriculum and practical activities', 'Setup and implementation support', 'Guidance on starting a STEM lab'] }, { name: 'requirements', label: 'Additional requirements', kind: 'textarea', optional: true, wide: true }],
  },
  'teacher-development-programs': {
    comparison: [['Technology exposure may be limited or mainly theoretical', 'Teachers explore technologies through clear explanations and practical demonstrations'], ['It can be hard to find age-appropriate activities for students', 'Training helps educators identify projects and connect them with classroom concepts'], ['Teachers may need support to run activities independently', 'Guided exploration builds confidence for meaningful classroom use']],
    audience: ['Teachers from any academic subject, including Science and Mathematics.', 'Computer Science, IT, Robotics, and STEM instructors.', 'Academic coordinators, principals, and school management teams.', 'Beginners are welcome; the program is not intended to turn teachers into engineers.'],
    gallery: ['Teachers exploring robotics kits', 'AI and technology demonstrations', 'Electronics, IoT, and Arduino activities', '3D design and classroom project ideas'], enquiryTitle: 'Empower your teachers with practical technology learning', enquiryText: 'Tell us about your team, areas of interest, preferred training mode, and duration.', submitLabel: 'Request teacher training', partnerText: 'We work with schools to support teacher development, technology awareness, and practical STEM learning.',
    fields: [...commonFields, { name: 'teachers', label: 'Number of teachers', kind: 'text', placeholder: 'Approximate number' }, { name: 'subjects', label: 'Subjects / departments', kind: 'text', placeholder: 'e.g. Science, Mathematics' }, { name: 'mode', label: 'Preferred training mode', kind: 'select', options: ['At school', 'At Stackenzo training centre', 'Online', 'Open to discussion'] }, { name: 'areas', label: 'Training areas', kind: 'select', options: ['Artificial Intelligence', 'Robotics and automation', 'IoT', 'Electronics and embedded systems', '3D design and printing', 'STEM and project-based learning', 'Multiple technology areas'] }, { name: 'duration', label: 'Preferred duration', kind: 'select', options: ['One day', 'Two days', 'Three days', 'Long-term training', 'To be discussed'] }, { name: 'requirements', label: 'Additional requirements', kind: 'textarea', optional: true, wide: true }],
  },
  'technology-awareness-program': {
    comparison: [['Students may know technology names without understanding them', 'Simple explanations and demonstrations introduce how technologies work'], ['Examples may focus on definitions or benefits only', 'Real-world uses, limitations, and responsible use are discussed'], ['Complex ideas can feel distant or difficult', 'Age-appropriate examples make current and emerging topics approachable']],
    audience: ['Upper-primary, middle, and secondary students.', 'Schools introducing current and emerging technologies at a foundational level.', 'Student groups curious about AI, robotics, IoT, AR/VR, drones, 3D printing, and more.'],
    gallery: ['Everyday technology discussions', 'AI, robotics, and smart devices', 'Drones, AR/VR, and 3D printing', 'Student questions and demonstrations'], enquiryTitle: 'Start a technology awareness program', enquiryText: 'Choose the student groups, session format, and technology topics that suit your school.', submitLabel: 'Enquire now', partnerText: 'We work with educational institutions to make emerging technologies understandable through age-appropriate sessions.',
    fields: [...commonFields, { name: 'classes', label: 'Classes / grade levels', kind: 'text', placeholder: 'Participating classes' }, { name: 'students', label: 'Approximate participants', kind: 'text', placeholder: 'e.g. 80' }, { name: 'format', label: 'Preferred format', kind: 'select', options: ['One-day session', 'Two-day program', 'Multi-day program', 'Series of sessions', 'Discuss with us'] }, { name: 'topics', label: 'Technology interests', kind: 'text', placeholder: 'AI, robotics, IoT, AR/VR…' }, { name: 'requirements', label: 'Additional requirements', kind: 'textarea', optional: true, wide: true }],
  },
};
const collegeCommonFields: ProgramField[] = [
  { name: 'institution', label: 'College / university name', placeholder: 'Your institution' },
  { name: 'location', label: 'College location', placeholder: 'City or district' },
  { name: 'contact', label: 'Contact person', placeholder: 'Full name' },
  { name: 'designation', label: 'Designation', kind: 'select', options: ['Principal / Director', 'Head of Department', 'Faculty member', 'Placement officer', 'Event coordinator', 'Student coordinator', 'Other'] },
  { name: 'department', label: 'Department', placeholder: 'e.g. ECE, CSE, Mechanical' },
  { name: 'mobile', label: 'Mobile number', kind: 'tel', placeholder: '+91 …' },
  { name: 'email', label: 'Email address', kind: 'email', placeholder: 'you@college.edu' },
];
const provisionalFieldContent: ProgramPageContent = {
  comparison: [['Faculty may have limited time or access to new technology tools', 'Structured exposure explores selected technologies and practical platforms'], ['Concepts can remain separate from classroom implementation', 'Demonstrations and guided activities help connect ideas with academic use'], ['Application to coursework or project work may be unclear', 'Participants discuss potential teaching, student project, and research applications']],
  audience: ['Engineering and technology faculty members.', 'Department heads, academic coordinators, and technical staff.', 'Institutions seeking faculty exposure to selected current technologies.'],
  gallery: ['Faculty technology sessions', 'Technical demonstrations', 'Guided practical exploration', 'Teaching and project discussions'], enquiryTitle: 'Discuss an FDP for your institution', enquiryText: 'This is a provisional outline based on the supplied FDP filename. Share the institution’s development goals and preferred technology areas so the program scope can be discussed.', submitLabel: 'Discuss an FDP', partnerText: 'The outline is provisional because the supplied FDP document contains Hackathons content. Institutional priorities and the final FDP scope should be confirmed with Stackenzo.',
  fields: [...collegeCommonFields, { name: 'faculty', label: 'Number of faculty participants', placeholder: 'Approximate number' }, { name: 'areas', label: 'Technology areas', kind: 'text', placeholder: 'e.g. AI, robotics, IoT' }, { name: 'mode', label: 'Preferred format', kind: 'select', options: ['At the institution', 'At Stackenzo training centre', 'Online', 'Open to discussion'] }, { name: 'duration', label: 'Preferred duration', kind: 'text', optional: true, placeholder: 'To be discussed' }, { name: 'requirements', label: 'Additional requirements', kind: 'textarea', optional: true, wide: true }],
  provisional: true,
};
const collegePageContent: Record<string, ProgramPageContent> = {
  'technology-awareness-programs': {
    comparison: [['Technology may be presented mainly as definitions or syllabus content', 'Participants explore how selected technologies work and connect across fields'], ['Industry use cases and limitations may be less visible', 'Examples and demonstrations show applications, challenges, and impact'], ['Career and research pathways can be difficult to connect to concepts', 'Sessions discuss emerging opportunities, trends, and project relevance']],
    audience: ['B.Tech, engineering, diploma, undergraduate, and postgraduate students.', 'Research scholars and faculty members.', 'Heads of departments, technical staff, and academic teams.', 'Programs can be customized for ECE, EEE, CSE, IT, Mechanical, Civil, and related departments.'],
    gallery: ['Technology awareness sessions', 'AI and robotics demonstrations', 'EV, drones, and aerospace technologies', '3D printing and student–faculty discussions'], enquiryTitle: 'Bring technology awareness to your institution', enquiryText: 'Choose technology domains, audiences, and a program format suited to your academic departments and institutional interests.', submitLabel: 'Enquire about a program', partnerText: 'Stackenzo collaborates with colleges and universities to introduce current and emerging technologies to students and faculty.',
    fields: [...collegeCommonFields, { name: 'audience', label: 'Target audience', placeholder: 'Students, faculty, research scholars…' }, { name: 'participants', label: 'Expected participants', placeholder: 'Approximate number' }, { name: 'format', label: 'Preferred program format', kind: 'select', options: ['One day', 'Two days', 'Three days', 'Customized multi-day program'] }, { name: 'domains', label: 'Technology domains of interest', kind: 'text', placeholder: 'AI, IoT, robotics, EVs…' }, { name: 'schedule', label: 'Preferred schedule', placeholder: 'Preferred dates or term', optional: true }, { name: 'requirements', label: 'Additional requirements', kind: 'textarea', optional: true, wide: true }],
  },
  hackathons: {
    comparison: [['Learning and problem solving can happen separately from collaborative making', 'Teams work together around a shared challenge'], ['Ideas may not have a clear path to implementation', 'Participants move from problem identification to design and development'], ['Projects may get limited testing or presentation practice', 'Teams test, improve, demonstrate, and present their solutions']],
    audience: ['B.Tech, engineering, diploma, degree, and postgraduate students.', 'Students from technical and non-technical disciplines interested in problem solving.', 'Individual participants, teams, interdepartmental groups, or inter-college participants.'],
    gallery: ['Team brainstorming and idea development', 'Hardware and software prototyping', 'Mentoring, testing, and project development', 'Final demonstrations and presentations'], enquiryTitle: 'Be part of the innovation challenge', enquiryText: 'Register interest as a participant or discuss organizing a Stackenzo Hackathon at your institution.', submitLabel: 'Register for a hackathon', partnerText: 'Stackenzo collaborates with engineering colleges, universities, and institutions to organize innovation-focused hackathons.',
    fields: [{ name: 'contact', label: 'Student / coordinator name', placeholder: 'Full name' }, { name: 'email', label: 'Email address', kind: 'email', placeholder: 'you@example.com' }, { name: 'mobile', label: 'Mobile number', kind: 'tel', placeholder: '+91 …' }, { name: 'institution', label: 'College / university name', placeholder: 'Your institution' }, { name: 'department', label: 'Engineering branch / department', placeholder: 'e.g. ECE, CSE' }, { name: 'year', label: 'Current academic year', placeholder: 'e.g. III year' }, { name: 'participation', label: 'Participation type', kind: 'select', options: ['Individual', 'Team', 'College / institution organizer'] }, { name: 'hackathonType', label: 'Preferred hackathon type', kind: 'select', options: ['Hardware', 'Software', 'Hardware + Software', 'AI and Machine Learning', 'Data Science and Analytics', 'Social Innovation', 'Open Innovation', 'Domain-Specific', 'Interdisciplinary'] }, { name: 'technology', label: 'Technology domain', placeholder: 'Preferred technology area' }, { name: 'team', label: 'Team name (if applicable)', optional: true }, { name: 'members', label: 'Number of team members', optional: true }, { name: 'duration', label: 'Preferred duration', kind: 'select', options: ['One day', 'Two days', 'Three days', 'Extended hackathon'] }, { name: 'idea', label: 'Problem statement / idea', kind: 'textarea', optional: true, wide: true }, { name: 'requirements', label: 'Additional requirements', kind: 'textarea', optional: true, wide: true }],
  },
  'btech-internship-programs': {
    comparison: [['Technical concepts may be studied without much implementation', 'Concepts are paired with guided practical development'], ['Limited access to relevant tools and platforms', 'Interns work with domain-related hardware, software, and development tools'], ['Academic topics can be detached from engineering applications', 'Participants design, build, test, document, and demonstrate a project']],
    audience: ['Pre-final- and final-year B.Tech students.', 'ECE, EEE, CSE, IT, Mechanical, and other relevant branches.', 'Students selecting a domain aligned to their interests and career goals.'],
    gallery: ['Embedded systems and Arduino development', 'Robotics and IoT projects', 'AI, PCB, and software development', 'Project testing and technical presentations'], enquiryTitle: 'Apply for a Stackenzo internship', enquiryText: 'Choose your preferred technology domain, internship track, and duration. The team can discuss suitable options with you.', submitLabel: 'Apply for internship', partnerText: 'Stackenzo collaborates with engineering colleges and universities to provide practical technical learning and project development opportunities.',
    fields: [{ name: 'student', label: 'Student name', placeholder: 'Full name' }, { name: 'email', label: 'Email address', kind: 'email', placeholder: 'you@example.com' }, { name: 'mobile', label: 'Mobile number', kind: 'tel', placeholder: '+91 …' }, { name: 'institution', label: 'College / university name', placeholder: 'Your institution' }, { name: 'branch', label: 'Engineering branch', placeholder: 'e.g. ECE, CSE' }, { name: 'year', label: 'Current academic year', placeholder: 'e.g. III year' }, { name: 'domain', label: 'Preferred internship domain', kind: 'select', options: ['Embedded Systems', 'Robotics', 'IoT', 'AI / Machine Learning', 'Computer Vision', 'PCB Design', 'Software Development', 'Data Science', 'Cloud / DevOps', 'Cybersecurity', 'Industry 4.0', 'Product Development'] }, { name: 'track', label: 'Preferred internship program', placeholder: 'Specific project or track' }, { name: 'duration', label: 'Preferred duration', kind: 'select', options: ['3 months', '6 months'] }, { name: 'interests', label: 'Project / technical interests', kind: 'textarea', optional: true, wide: true }, { name: 'requirements', label: 'Additional requirements or message', kind: 'textarea', optional: true, wide: true }],
  },
  'industry-oriented-technical-workshops': {
    comparison: [['Technical learning may focus mainly on classroom explanations', 'Sessions pair technical foundations with guided implementation'], ['Exposure may be limited to syllabus technologies', 'Participants explore relevant industry tools, platforms, and applications'], ['Hardware and software may remain separate concepts', 'Students use tools and components to develop mini-projects and applications']],
    audience: ['II, III, and IV year engineering students.', 'Students interested in emerging technology and practical project work.', 'Workshops can be tailored to the department, year, technical background, and institution.'],
    gallery: ['College technical workshops', 'Arduino, ESP32, and embedded systems', 'Robotics, AI, and IoT development', 'PCB design and mini-project presentations'], enquiryTitle: 'Bring industry-oriented workshops to your institution', enquiryText: 'Choose the technical domain, student years, and workshop duration that fit your academic requirements.', submitLabel: 'Request a workshop', partnerText: 'Stackenzo works with colleges and universities to deliver industry-oriented technical learning and practical training.',
    fields: [...collegeCommonFields, { name: 'students', label: 'Number of students', placeholder: 'Approximate number' }, { name: 'year', label: 'Student year', kind: 'select', options: ['II Year', 'III Year', 'IV Year', 'Multiple years'] }, { name: 'domain', label: 'Workshop technology domain', kind: 'select', options: ['Embedded Systems', 'Internet of Things (IoT)', 'Robotics', 'Artificial Intelligence', 'Machine Learning', 'Data Science', 'PCB Design and Electronics', 'Software Development', 'Software Testing', 'Cloud Computing', 'Cybersecurity', 'Industry 4.0 and Industrial Automation', 'Integrated Technologies and Product Development', 'Other'] }, { name: 'format', label: 'Preferred workshop format', kind: 'select', options: ['One-day workshop', 'Two-day hands-on workshop', 'Three-day technical workshop', 'Five-day intensive workshop', 'To be discussed'] }, { name: 'date', label: 'Preferred workshop date', placeholder: 'Optional', optional: true }, { name: 'requirements', label: 'Additional requirements', kind: 'textarea', optional: true, wide: true }],
  },
  'faculty-development-programs': provisionalFieldContent,
};
const navItems = [['Home', '/#home'], ['School Programs', '/school-programs'], ['College Programs', '/college-programs'], ['Courses', '/courses'], ['Gallery', '/#gallery'], ['About', '/about']] as const;
const photo = (id: string, width = 900) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=82`;

function Reveal({ children, className = '', delay = 0, scrollDepth = false, cardReveal = false }: { children: React.ReactNode; className?: string; delay?: number; scrollDepth?: boolean; cardReveal?: boolean }) {
  const reduce = useReducedMotion();
  const [cardRevealed, setCardRevealed] = useState(reduce);
  const initial = reduce ? false : cardReveal ? { opacity: 0, y: 34, scale: .98 } : scrollDepth ? { opacity: 0, y: 52, rotateX: 5, scale: .975, filter: 'blur(7px)' } : { opacity: 0, y: 24 };
  const visible = scrollDepth ? { opacity: 1, y: 0, rotateX: 0, scale: 1, filter: 'blur(0px)' } : { opacity: 1, y: 0 };
  const classes = [className, cardReveal ? 'home-program-card-reveal' : '', cardRevealed ? 'is-revealed' : ''].filter(Boolean).join(' ');
  return <motion.div className={classes} initial={initial} whileInView={visible} viewport={{ once: true, amount: .16 }} onAnimationStart={() => { if (cardReveal) setCardRevealed(true); }} transition={{ duration: cardReveal ? .82 : scrollDepth ? .85 : .7, delay, ease: [.2, .7, .25, 1] }}>{children}</motion.div>;
}
function Header({ detail = false }: { detail?: boolean }) {
  const [open, setOpen] = useState(false); const [scrolled, setScrolled] = useState(false);
  const [schoolMenuOpen, setSchoolMenuOpen] = useState(false); const [collegeMenuOpen, setCollegeMenuOpen] = useState(false); const [courseMenuOpen, setCourseMenuOpen] = useState(false);
  const [activeHash, setActiveHash] = useState(window.location.hash);
  React.useEffect(() => { const fn = () => setScrolled(window.scrollY > 20); window.addEventListener('scroll', fn, { passive: true }); return () => window.removeEventListener('scroll', fn); }, []);
  React.useEffect(() => { const fn = () => setActiveHash(window.location.hash); window.addEventListener('hashchange', fn); return () => window.removeEventListener('hashchange', fn); }, []);
  const homeHref = (href: string) => href.startsWith('/#') || href.startsWith('/') ? href : detail ? `/${href}` : href;
  const currentPage = window.location.pathname.replace(/\/+$/, '') || '/';
  const isActive = (label: string, href: string) => {
    if (href.startsWith('/#')) {
      const schoolRoute = label === 'School Programs' && currentPage.startsWith('/school-programs');
      const collegeRoute = label === 'College Programs' && currentPage.startsWith('/college-programs');
      const homePage = label === 'Home' && currentPage === '/' && !activeHash;
      return activeHash === href.slice(1) || schoolRoute || collegeRoute || homePage;
    }
    return currentPage === href || currentPage.startsWith(`${href}/`);
  };
  return <header className={`site-header ${scrolled ? 'is-scrolled' : ''}`}>
    <a className="wordmark" href={homeHref('#home')} aria-label="Stackenzo EdTech home"><span className="brand-mark">S<span>.</span></span><span>stackenzo<small>EDTECH</small></span></a>
    <nav className="desktop-nav" aria-label="Main navigation">{navItems.map(([label, href]) => {
      if (label === 'Courses') {
        const selected = isActive(label, href);
        return <div className={`desktop-nav-dropdown${selected ? ' is-current' : ''}${courseMenuOpen ? ' is-open' : ''}`} key={label}>
          <a className="desktop-nav-dropdown-link" aria-current={selected ? 'page' : undefined} href={homeHref(href)}>{label}</a>
          <button className="desktop-nav-dropdown-toggle" type="button" aria-label="Open Courses menu" aria-expanded={courseMenuOpen} onClick={() => setCourseMenuOpen((value) => !value)}><ChevronDown size={13} /></button>
          <div className="desktop-nav-dropdown-menu">
            <a href="/courses" aria-current={currentPage === '/courses' ? 'page' : undefined}>All courses</a>
            {courseCategories.map((category) => <a href={`/courses/${category.slug}`} aria-current={currentPage === `/courses/${category.slug}` ? 'page' : undefined} key={category.slug}>{category.title}</a>)}
          </div>
        </div>;
      }
      if (label === 'School Programs' || label === 'College Programs') {
        const school = label === 'School Programs';
        const programs = school ? schoolPrograms : collegePrograms;
        const directoryHref = school ? '/school-programs' : '/college-programs';
        const menuOpen = school ? schoolMenuOpen : collegeMenuOpen;
        const setMenuOpen = school ? setSchoolMenuOpen : setCollegeMenuOpen;
        const selected = isActive(label, href);
        return <div className={`desktop-nav-dropdown${selected ? ' is-current' : ''}${menuOpen ? ' is-open' : ''}`} key={label}>
          <a className="desktop-nav-dropdown-link" aria-current={selected ? 'page' : undefined} href={homeHref(href)}>{label}</a>
          <button className="desktop-nav-dropdown-toggle" type="button" aria-label={`Open ${label} menu`} aria-expanded={menuOpen} onClick={() => setMenuOpen((value) => !value)}><ChevronDown size={13} /></button>
          <div className="desktop-nav-dropdown-menu">
            <a href={directoryHref} aria-current={currentPage === directoryHref ? 'page' : undefined}>All {label.toLowerCase()}</a>
            {programs.map((program) => <a href={`${directoryHref}/${program.slug}`} aria-current={currentPage === `${directoryHref}/${program.slug}` ? 'page' : undefined} key={program.slug}>{program.title}</a>)}
          </div>
        </div>;
      }
      const selected = isActive(label, href);
      return <a className={selected ? 'is-active' : ''} aria-current={selected ? 'page' : undefined} key={label} href={homeHref(href)} onClick={() => { if (href.startsWith('/#')) setActiveHash(href.slice(1)); }}>{label}</a>;
    })}</nav>
    <a className="button button-small button-light nav-cta" href="#contact">Enquire now <ArrowUpRight size={15} /></a>
    <button className="menu-toggle" type="button" onClick={() => setOpen(!open)} aria-expanded={open} aria-label={open ? 'Close menu' : 'Open menu'}>{open ? <X /> : <Menu />}</button>
    <div className={`mobile-nav ${open ? 'mobile-nav-open' : ''}`} aria-hidden={!open}>{navItems.map(([label, href]) => {
      if (label === 'Courses') {
        const selected = isActive(label, href);
        return <div className="mobile-nav-dropdown" key={label}>
          <div className="mobile-nav-dropdown-row">
            <a className={`mobile-nav-dropdown-link${selected ? ' is-active' : ''}`} aria-current={selected ? 'page' : undefined} href={homeHref(href)} onClick={() => setOpen(false)}>{label}<ArrowUpRight size={15} /></a>
            <button type="button" className="mobile-nav-dropdown-toggle" aria-label="Open Courses menu" aria-expanded={courseMenuOpen} onClick={() => setCourseMenuOpen((value) => !value)}><ChevronDown size={15} /></button>
          </div>
          {courseMenuOpen && <div className="mobile-nav-submenu">
            <a href="/courses" aria-current={currentPage === '/courses' ? 'page' : undefined} onClick={() => setOpen(false)}>All courses</a>
            {courseCategories.map((category) => <a href={`/courses/${category.slug}`} aria-current={currentPage === `/courses/${category.slug}` ? 'page' : undefined} key={category.slug} onClick={() => setOpen(false)}>{category.title}<ArrowUpRight size={14} /></a>)}
          </div>}
        </div>;
      }
      if (label === 'School Programs' || label === 'College Programs') {
        const school = label === 'School Programs';
        const programs = school ? schoolPrograms : collegePrograms;
        const directoryHref = school ? '/school-programs' : '/college-programs';
        const menuOpen = school ? schoolMenuOpen : collegeMenuOpen;
        const setMenuOpen = school ? setSchoolMenuOpen : setCollegeMenuOpen;
        const selected = isActive(label, href);
        return <div className="mobile-nav-dropdown" key={label}>
          <div className="mobile-nav-dropdown-row">
            <a className={`mobile-nav-dropdown-link${selected ? ' is-active' : ''}`} aria-current={selected ? 'page' : undefined} href={homeHref(href)} onClick={() => setOpen(false)}>{label}<ArrowUpRight size={15} /></a>
            <button type="button" className="mobile-nav-dropdown-toggle" aria-label={`Open ${label} menu`} aria-expanded={menuOpen} onClick={() => setMenuOpen((value) => !value)}><ChevronDown size={15} /></button>
          </div>
          {menuOpen && <div className="mobile-nav-submenu">
            <a href={directoryHref} aria-current={currentPage === directoryHref ? 'page' : undefined} onClick={() => setOpen(false)}>All {label.toLowerCase()}</a>
            {programs.map((program) => <a href={`${directoryHref}/${program.slug}`} aria-current={currentPage === `${directoryHref}/${program.slug}` ? 'page' : undefined} key={program.slug} onClick={() => setOpen(false)}>{program.title}<ArrowUpRight size={14} /></a>)}
          </div>}
        </div>;
      }
      const selected = isActive(label, href);
      return <a className={selected ? 'is-active' : ''} aria-current={selected ? 'page' : undefined} key={label} href={homeHref(href)} onClick={() => { if (href.startsWith('/#')) setActiveHash(href.slice(1)); setOpen(false); }}>{label}<ArrowUpRight size={16} /></a>;
    })}<a className="button button-light" href="#contact" onClick={() => setOpen(false)}>Enquire now <ArrowUpRight size={16} /></a></div>
  </header>;
}
function Eyebrow({ children }: { children: React.ReactNode }) { return <div className="eyebrow"><span className="eyebrow-dot" />{children}</div>; }
function DetailAnimatedArt({ slug, label, group, icon }: { slug: string; label: string; group: string; icon: React.ReactNode }) {
  const reduce = useReducedMotion();
  const shortLabel = label.length > 23 ? `${label.slice(0, 20)}…` : label;
  return <motion.div className={`program-detail-art detail-art-scene detail-art-${slug}`} aria-label={`${label} animated technical illustration`} role="img"
    initial={reduce ? false : { opacity: 0, scale: .88, rotate: -3 }} animate={{ opacity: 1, scale: 1, rotate: 0 }} transition={{ duration: .9, ease: [.2, .7, .25, 1] }}>
<<<<<<< HEAD
    <HeroPhoto seed={slug} /><div className="program-art-orbit orbit-one" /><div className="program-art-orbit orbit-two" /><div className="detail-art-orbit orbit-three" />
=======
    <div className="program-art-orbit orbit-one" /><div className="program-art-orbit orbit-two" /><div className="detail-art-orbit orbit-three" />
>>>>>>> 02ec29d87654c87c468c9aece07749fdb13c720f
    <div className="detail-art-axis axis-x" /><div className="detail-art-axis axis-y" />
    <motion.div className="program-art-icon detail-art-core" animate={reduce ? undefined : { y: [0, -11, 0], rotateY: [0, 10, 0, -10, 0], rotateZ: [-5, -2, -5] }} transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}>
      <span className="detail-art-core-sheen" />{icon}
    </motion.div>
    <span className="detail-art-node node-a" /><span className="detail-art-node node-b" /><span className="detail-art-node node-c" />
    <motion.div className="detail-art-data data-a" animate={reduce ? undefined : { y: [0, -6, 0] }} transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut' }}><i />{shortLabel.toUpperCase()}</motion.div>
    <motion.div className="detail-art-data data-b" animate={reduce ? undefined : { y: [0, 7, 0] }} transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut', delay: .4 }}><i />{group.toUpperCase()}</motion.div>
    <div className="detail-art-signal"><span /><span /><span /><span /><span /><span /><span /><span /><span /><span /><span /><span /></div>
    <span className="detail-art-caption">LEARN <b>·</b> BUILD <b>·</b> EXPLORE</span><i className="detail-art-id">STACKENZO / {group.toUpperCase()}</i>
  </motion.div>;
}
function SchoolRoverVisual() {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], [34, -34]);
  const rotateX = useTransform(scrollYProgress, [0, .5, 1], [2, 0, -2]);
  return <motion.div ref={ref} style={reduce ? undefined : { y, rotateX }} className="school-rover-visual" aria-label="Interactive 3D STEM DIY robotics kit rover">
    <div className="scene-grid" /><div className="scene-ring ring-one" /><div className="scene-ring ring-two" />
    <Scene mode="hero" />
    <div className="school-rover-label"><span className="live-dot" />STEM DIY ROBOTICS KIT <i>·</i> 2WD SENSOR ROVER</div>
  </motion.div>;
}
function CollegeInnovationVisual() {
  const reduce = useReducedMotion();
  const [exploded, setExploded] = useState(false);
  const [hovered, setHovered] = useState<string | null>(null);
  const [hoverPosition, setHoverPosition] = useState<HoverPosition | null>(null);
  const hoverClearTimer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(hoverClearTimer.current), []);
  const explanations: Record<string, string> = {
    'Controller board': 'The printed circuit board routes power and signals between the project modules.',
    'Microcontroller': 'The programmable controller processes inputs and coordinates the prototype.',
    'Sensor module': 'Sensors capture real-world signals so projects can measure and respond.',
    'Power module': 'Power regulation supplies the voltage required by the controller and connected circuits.',
    'Capacitors': 'Capacitors help smooth voltage and stabilize the electronics circuit.',
    'Development board': 'A development board makes it easier to prototype, connect, and test an engineering idea.',
  };
  const reportHover = (name: string | null, position?: HoverPosition | null) => {
    window.clearTimeout(hoverClearTimer.current);
    if (!name) { hoverClearTimer.current = window.setTimeout(() => { setHovered(null); setHoverPosition(null); }, 70); return; }
    setHovered(name); setHoverPosition(position ?? null);
  };
  const fallback = <div className="college-scene-loading" role="status"><div className="scene-loading-orbit"><i /><b /></div><span>PREPARING THE ENGINEERING LAB</span></div>;
  return <div className="college-lab-visual" aria-label="Interactive 3D college engineering project lab">
    <div className="scene-grid" /><div className="scene-ring ring-one" /><div className="scene-ring ring-two" />
    <div className="college-lab-label"><span className="live-dot" />ENGINEERING PROJECT LAB <i>·</i> PROTOTYPE SYSTEM</div>
    <div className="college-scene-canvas"><Suspense fallback={fallback}><CollegeScene exploded={exploded} allowMotion={!reduce} onHover={reportHover} /></Suspense>{hovered && hoverPosition && <HoverDetail tone="teal" position={hoverPosition} label={hovered} description={explanations[hovered] ?? 'A supporting module in the project prototype.'} />}</div>
    <div className="college-scene-controls"><div className={`college-scene-readout ${hovered ? 'college-scene-readout-muted' : ''}`} aria-live="polite"><span>{exploded ? 'EXPLODED VIEW · SYSTEM MODULES' : 'CONNECTED · ENGINEERING LAB'}</span><strong>A connected project system.</strong><p>Electronics, embedded control, sensors, and connected ideas working together.</p></div><div className="college-scene-actions"><button type="button" onClick={() => setExploded((value) => !value)} aria-pressed={exploded}><MoveUpRight size={14} />{exploded ? 'Reassemble system' : 'Explode system'}</button><span>Drag to orbit · scroll to zoom</span></div></div>
    <div className="college-lab-tags">ELECTRONICS <i>·</i> EMBEDDED <i>·</i> IoT <i>·</i> PROTOTYPING</div>
  </div>;
}
function CourseLearningVisual() {
  const reduce = useReducedMotion();
  const [spread, setSpread] = useState(false);
  const [hovered, setHovered] = useState<string | null>(null);
  const [hoverPosition, setHoverPosition] = useState<HoverPosition | null>(null);
  const hoverClearTimer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(hoverClearTimer.current), []);
  const selected = courseCategories.find((category) => category.title === hovered);
  const reportHover = (title: string | null, position?: HoverPosition | null) => {
    window.clearTimeout(hoverClearTimer.current);
    if (!title) { hoverClearTimer.current = window.setTimeout(() => { setHovered(null); setHoverPosition(null); }, 70); return; }
    setHovered(title); setHoverPosition(position ?? null);
  };
  const fallback = <div className="course-scene-loading" role="status"><div className="scene-loading-orbit"><i /><b /></div><span>PREPARING THE COURSE MAP</span></div>;
  return <div className="course-learning-visual" aria-label="Interactive 3D map of Stackenzo course areas">
    <div className="scene-grid" /><div className="scene-ring ring-one" /><div className="scene-ring ring-two" />
    <div className="course-map-label"><span className="live-dot" />11 TECHNOLOGY PATHS <i>·</i> ONE LEARNING NETWORK</div>
    <div className="course-scene-canvas"><Suspense fallback={fallback}><CourseScene topics={courseCategories.map((category) => category.title)} spread={spread} allowMotion={!reduce} onHover={reportHover} /></Suspense>{selected && hoverPosition && <HoverDetail position={hoverPosition} label={selected.title} description={selected.description} />}</div>
    <div className={`course-map-readout ${selected ? 'course-map-readout-muted' : ''}`} aria-live="polite"><span>{spread ? 'EXPLORE · TECHNOLOGY AREAS' : 'CONNECTED · PRACTICAL LEARNING'}</span><strong>One network. Many directions.</strong><p>Choose a path across AI, robotics, software, electronics, and emerging systems.</p></div>
    <div className="course-map-controls"><button type="button" onClick={() => setSpread((value) => !value)} aria-pressed={spread}><MoveUpRight size={14} />{spread ? 'Connect the paths' : 'Explore course paths'}</button><span>Hover to preview · drag to orbit</span></div>
    <div className="course-map-categories">AI <i>·</i> ROBOTICS <i>·</i> SOFTWARE <i>·</i> ELECTRONICS <i>·</i> INDUSTRY 4.0</div>
  </div>;
}
function Hero() {
  const reduceMotion = useReducedMotion();
  const heroVideoRef = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const video = heroVideoRef.current;
    if (!video) return;
    if (reduceMotion) {
      video.pause();
      video.currentTime = 0;
      return;
    }
    void video.play().catch(() => {});
  }, [reduceMotion]);
  return <section className="hero hero-home-quiet" id="home">
    <div className="hero-glow" />
    <div className="hero-edtech-visual" role="img" aria-label="A short video showing learning progress from school robotics to college engineering and advanced technology">
      <img className="hero-edtech-photo" src="/assets/hero-learning-journey.png" alt="" />
      <video ref={heroVideoRef} className="hero-edtech-video" muted loop playsInline preload="metadata" poster="/assets/hero-learning-journey.png" aria-hidden="true" tabIndex={-1}>
        <source src="/assets/homepage-learning-journey.mp4" type="video/mp4" />
      </video>
      <div className="hero-edtech-vignette" />
      <div className="hero-edtech-caption">SENSING <span>→</span> THINKING <span>→</span> BUILDING</div>
    </div>
    <div className="hero-copy"><motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .55 }}><Eyebrow>EDTECH</Eyebrow></motion.div>
      <motion.h1 initial={{ opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .8, delay: .1 }}>Learn<span>.</span><br />Build<span>.</span><br /><em>Inspire.</em></motion.h1>
      <motion.p className="hero-intro" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: .7, delay: .4 }}>Explore the technologies shaping tomorrow through hands-on learning in robotics, artificial intelligence, coding, and engineering.</motion.p>
      <motion.div className="hero-actions" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: .7, delay: .52 }}><a className="button button-accent" href="#programs">Explore programs <ArrowUpRight size={16} /></a><a className="button button-outline" href="#contact">Partner with us <ArrowUpRight size={16} /></a></motion.div>
<<<<<<< HEAD
=======
      <motion.div className="hero-note" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: .85 }}><span className="note-line" />Practical learning for curious minds</motion.div>
>>>>>>> 02ec29d87654c87c468c9aece07749fdb13c720f
    </div>
    <a className="scroll-hint" href="#programs"><span>Scroll to explore</span><ArrowDown size={16} /></a>
    
  </section>;
}
function SectionHeading({ eyebrow, title, text }: { eyebrow: string; title: React.ReactNode; text?: string }) {
  return <div className="section-heading"><div><Eyebrow>{eyebrow}</Eyebrow><h2>{title}</h2></div>{text && <p>{text}</p>}</div>;
}
function ProgramCards() {
  return <section className="programs section-wrap" id="programs"><div className="section-heading programs-section-heading">
    <div><Eyebrow>Learning, made tangible</Eyebrow><h2>Curiosity becomes<br /><em>creation.</em></h2></div>
    <aside className="programs-heading-aside"><p>Explore practical technology learning for schools and colleges.</p><div className="programs-heading-paths" aria-label="Available learning pathways"><div><strong>{String(schoolPrograms.length).padStart(2, '0')}</strong><span>School programs</span></div><div><strong>{String(collegePrograms.length).padStart(2, '0')}</strong><span>College programs</span></div><div><strong>{String(courseCategories.length).padStart(2, '0')}</strong><span>Course areas</span></div></div></aside>
  </div>
    <div className="program-grid">
<<<<<<< HEAD
      <Reveal cardReveal delay={.04}><article className="program-card school-card home-program-card" id="schools"><div className="program-image"><img src="/assets/hero-students-edtech.png" alt="School students collaborating to build and test a STEM robotics rover" loading="lazy" /><div className="image-wash" /><div className="program-icon"><School size={21} /></div></div><div className="program-content school-program-content"><div><span className="micro-label">SCHOOL PROGRAMS</span><h3>Practical learning.<br /><em>Built for curious minds.</em></h3><p>Select a program to explore its full details.</p></div><nav className="school-program-links" aria-label="School programs">{schoolPrograms.map((program) => <a key={program.slug} href={`/school-programs/${program.slug}`}><span>{program.title}</span><ArrowRight size={15} /></a>)}</nav></div></article></Reveal>
=======
      <Reveal cardReveal delay={.04}><article className="program-card school-card home-program-card" id="schools"><div className="program-image"><img src="/assets/school-programs-stem-robotics.png" alt="School students collaborating to build and test a STEM robotics rover" loading="lazy" /><div className="image-wash" /><div className="program-icon"><School size={21} /></div></div><div className="program-content school-program-content"><div><span className="micro-label">SCHOOL PROGRAMS</span><h3>Practical learning.<br /><em>Built for curious minds.</em></h3><p>Select a program to explore its full details.</p></div><nav className="school-program-links" aria-label="School programs">{schoolPrograms.map((program) => <a key={program.slug} href={`/school-programs/${program.slug}`}><span>{program.title}</span><ArrowRight size={15} /></a>)}</nav></div></article></Reveal>
>>>>>>> 02ec29d87654c87c468c9aece07749fdb13c720f
      <Reveal cardReveal delay={.16}><article className="program-card college-card home-program-card" id="colleges"><div className="program-image"><img src={photo('photo-1581092921461-eab62e97a780', 1200)} alt="Electronics components arranged for a practical technology project" loading="lazy" /><div className="image-wash" /><div className="program-icon"><Cpu size={21} /></div></div><div className="program-content school-program-content college-program-content"><div><span className="micro-label">COLLEGE PROGRAMS</span><h3>Learn the system.<br /><em>Shape what’s next.</em></h3><p>Select a program to explore its full details.</p></div><nav className="school-program-links" aria-label="College programs">{collegePrograms.map((program) => <a key={program.slug} href={`/college-programs/${program.slug}`}><span>{program.title}</span><ArrowRight size={15} /></a>)}</nav></div></article></Reveal>
    </div>
    <div className="home-directory-links"><a href="/school-programs">All school programs <ArrowUpRight size={15} /></a><a href="/college-programs">All college programs <ArrowUpRight size={15} /></a><a href="/courses">Browse all courses <ArrowUpRight size={15} /></a></div>
  </section>;
}
type ContentImage = { src: string; alt: string; caption: string; category?: string };
const ultrasonicProjectImages: ContentImage[] = [
<<<<<<< HEAD
  { src: '/assets/ultrasonic-object-avoidance.svg', alt: 'Animated HC-SR04 ultrasonic sensor rotating on a servo, connected to an Arduino and live radar display', caption: 'Servo-mounted HC-SR04 scanning with live radar' },
=======
  { src: '/assets/stackenzo-stem-robotics-kit.png', alt: 'Ultrasonic sensor mounted on a two-wheel robotics rover kit', caption: 'Ultrasonic sensor rover kit' },
>>>>>>> 02ec29d87654c87c468c9aece07749fdb13c720f
  { src: '/assets/school-programs-stem-robotics.png', alt: 'Students assembling and testing a robotics rover', caption: 'Building and testing the rover' },
  { src: '/assets/hero-students-edtech.png', alt: 'Learners collaborating around a sensor-based robotics project', caption: 'Collaborative robotics learning' },
];
const ultrasonicProject = {
  title: 'Ultrasonic Object Avoidance Robot',
  category: 'Robotics · School project',
  description: 'A guided mobile-robot project that uses ultrasonic distance readings to detect an obstacle and change the rover’s movement.',
  components: Object.values(componentNotes),
  workingPrinciple: 'The ultrasonic sensor measures the distance ahead and passes readings to the microcontroller. The control logic uses those readings to decide whether the path is clear; when an obstacle is detected, it changes the motor commands so the rover can turn away and continue moving.',
  images: ultrasonicProjectImages,
};
const projectImpactNumbers = { projects: 150, schools: 30, students: 1200 };
function MediaLightbox({ images, activeIndex, onChange, onClose }: { images: ContentImage[]; activeIndex: number; onChange: (index: number) => void; onClose: () => void }) {
  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
      if (event.key === 'ArrowLeft') onChange((activeIndex + images.length - 1) % images.length);
      if (event.key === 'ArrowRight') onChange((activeIndex + 1) % images.length);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [activeIndex, images.length, onChange, onClose]);
  const image = images[activeIndex];
  return <div className="media-lightbox" role="dialog" aria-modal="true" aria-label="Image preview" onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}>
    <button className="lightbox-close" type="button" onClick={onClose} aria-label="Close image preview"><X /></button>
    {images.length > 1 && <button className="lightbox-arrow lightbox-previous" type="button" onClick={() => onChange((activeIndex + images.length - 1) % images.length)} aria-label="Previous image"><ArrowRight /></button>}
    <figure className="lightbox-figure"><img src={image.src} alt={image.alt} /><figcaption>{image.caption}</figcaption></figure>
    {images.length > 1 && <button className="lightbox-arrow lightbox-next" type="button" onClick={() => onChange((activeIndex + 1) % images.length)} aria-label="Next image"><ArrowRight /></button>}
  </div>;
}
function Projects() {
  const [isOpen, setIsOpen] = useState(false);
  const [activeImage, setActiveImage] = useState<number | null>(null);
  const stats = [
    { value: projectImpactNumbers.projects, label: 'Projects delivered' },
    { value: projectImpactNumbers.schools, label: 'Schools reached', suffix: '' },
    { value: projectImpactNumbers.students, label: 'Students trained' },
  ];
  useEffect(() => {
    if (!isOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && activeImage === null) setIsOpen(false);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [activeImage, isOpen]);
  return <section className="projects-section section-wrap" id="gallery">
    <div className="section-heading projects-section-heading">
      <div><Eyebrow>Built through practice</Eyebrow><h2>Projects with<br /><em>a purpose.</em></h2><p>Explore a documented hands-on robotics project and how its sensing, control, and movement work together.</p></div>
      <aside className="project-impact" aria-label="Stackenzo project impact">
        {stats.map((stat) => <div key={stat.label}><strong><AnimatedCount value={stat.value} suffix={stat.suffix} /></strong><span>{stat.label}</span></div>)}
      </aside>
    </div>
    <article className="project-card">
      <div className="project-card-image">
        <img className="project-image" src={ultrasonicProject.images[0].src} alt={ultrasonicProject.images[0].alt} loading="lazy" />
        <div className="project-card-overlay"><button type="button" onClick={() => setIsOpen(true)}>View project details <ArrowUpRight size={17} /></button></div>
      </div>
      <div className="project-card-copy"><div><span className="project-kicker">{ultrasonicProject.category}</span><h3>{ultrasonicProject.title}</h3><p>{ultrasonicProject.description}</p></div><button className="project-detail-link" type="button" onClick={() => setIsOpen(true)}>Explore the project <ArrowRight size={17} /></button></div>
    </article>
    {isOpen && <div className="project-dialog-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setIsOpen(false); }}>
      <section className="project-dialog" role="dialog" aria-modal="true" aria-labelledby="project-dialog-title">
        <button className="project-dialog-close" type="button" onClick={() => setIsOpen(false)} aria-label="Close project details"><X /></button>
        <div className="project-dialog-heading"><span className="project-kicker">{ultrasonicProject.category}</span><h2 id="project-dialog-title">{ultrasonicProject.title}</h2><p>{ultrasonicProject.description}</p></div>
        <div className="project-dialog-content">
          <section><h3>Components</h3><ul className="project-components">{ultrasonicProject.components.map((component) => <li key={component.label}><strong>{component.label}</strong><span>{component.parts}</span></li>)}</ul></section>
          <section className="project-working"><h3>Working principle</h3><p>{ultrasonicProject.workingPrinciple}</p></section>
          <section className="project-dialog-gallery"><h3>Project images</h3><div>{ultrasonicProject.images.map((image, index) => <button type="button" key={image.src} onClick={() => setActiveImage(index)} aria-label={`View image: ${image.caption}`}><img src={image.src} alt={image.alt} /><span>{image.caption}</span></button>)}</div></section>
        </div>
      </section>
    </div>}
    {activeImage !== null && <MediaLightbox images={ultrasonicProject.images} activeIndex={activeImage} onChange={setActiveImage} onClose={() => setActiveImage(null)} />}
  </section>;
}
function ProgramDetailPage({ program, level = 'school' }: { program: SchoolProgram; level?: 'school' | 'college' }) {
  useEffect(() => { document.title = `${program.title} | Stackenzo EdTech`; return () => { document.title = 'Stackenzo EdTech | Robotics, AI and Practical Technology Learning'; }; }, [program.title]);
  const college = level === 'college';
  const content = college ? collegePageContent[program.slug] : programPageContent[program.slug];
  const programGroup = college ? 'college' : 'school';
  const galleryImages = ['photo-1518770660439-4636190af475', 'photo-1485827404703-89b55fcc595e', 'photo-1581092921461-eab62e97a780', 'photo-1516321318423-f06f85e504b3'];
  const programScrollReveal = true;
  useEffect(() => {
    if (!programScrollReveal || CSS.supports('animation-timeline: view()')) return;
    const root = document.querySelector('.program-detail--scroll-reveal');
    if (!root) return;
    const textItems = [...root.querySelectorAll<HTMLElement>('.program-detail-tagline, .program-flow-heading h2, .program-flow-heading p, .program-detail-section-heading h3, .program-detail-section-heading p')];
    const cardItems = [...root.querySelectorAll<HTMLElement>('.program-detail-card, .program-outcome-grid li, .comparison-row, .audience-list li, .program-gallery-card, .partner-logo-note, .program-enquiry-form, .program-final-cta')];
    const imageItems = [...root.querySelectorAll<HTMLElement>('.program-gallery-card img')];
    let frame = 0;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const viewport = window.innerHeight || 1;
        const progressFor = (item: HTMLElement, span: number) => Math.max(0, Math.min(1, (viewport - item.getBoundingClientRect().top) / span));
        textItems.forEach((item) => {
          const progress = progressFor(item, viewport * .7);
          item.style.translate = `0 ${(1 - progress) * 128}px`;
        });
        cardItems.forEach((item) => {
          const progress = progressFor(item, viewport * .7);
          item.style.translate = `0 ${(1 - progress) * 80}px`;
          item.style.scale = String(.97 + progress * .03);
        });
        imageItems.forEach((item) => {
          const progress = progressFor(item, viewport);
          item.style.opacity = String(progress);
          item.style.filter = `saturate(${progress}) contrast(${4 - progress * 3}) brightness(${.1 + progress * .9}) blur(${(1 - progress) * 3}px)`;
          item.style.scale = String(.98 + progress * .02);
        });
      });
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
      [...textItems, ...cardItems, ...imageItems].forEach((item) => { item.style.removeProperty('opacity'); item.style.removeProperty('translate'); item.style.removeProperty('filter'); item.style.removeProperty('scale'); });
    };
  }, [programScrollReveal]);
  return <><Header detail /><main className={`program-detail${programScrollReveal ? ' program-detail--scroll-reveal' : ''}`}>
<<<<<<< HEAD
    <section className="program-detail-hero"><FloatingTech /><div className="section-wrap program-detail-hero-inner"><a className="program-back-link" href={college ? '/#colleges' : '/#schools'}><ArrowRight size={15} /> All {programGroup} programs</a><div className="program-detail-copy"><Eyebrow>Stackenzo {programGroup} program</Eyebrow><h1>{program.title}</h1><p className="program-detail-tagline">{program.tagline}</p><a className="button button-accent" href="#registration">Explore this program <ArrowDown size={15} /></a></div><DetailAnimatedArt slug={program.slug} label={program.title} group={`${programGroup} program`} icon={program.icon} /></div></section>
=======
    <section className="program-detail-hero"><div className="section-wrap program-detail-hero-inner"><a className="program-back-link" href={college ? '/#colleges' : '/#schools'}><ArrowRight size={15} /> All {programGroup} programs</a><div className="program-detail-copy"><Eyebrow>Stackenzo {programGroup} program</Eyebrow><h1>{program.title}</h1><p className="program-detail-tagline">{program.tagline}</p><a className="button button-accent" href="#registration">Explore this program <ArrowDown size={15} /></a></div><DetailAnimatedArt slug={program.slug} label={program.title} group={`${programGroup} program`} icon={program.icon} /></div></section>
>>>>>>> 02ec29d87654c87c468c9aece07749fdb13c720f
    <section className="program-flow section-wrap" aria-label={`${program.title} program details`}>
      <section className="program-flow-section program-description-block" id="description">{content.provisional && <div className="provisional-program-note"><strong>PROVISIONAL PROGRAM OUTLINE</strong><span>The supplied FDP file contains Hackathons content. This outline is based on the FDP filename and needs confirmation.</span></div>}<ProgramSectionHeading label="THE PROGRAM" title="Description" text={program.description} />
        {program.sections.map((section, sectionIndex) => {
          const fullWidthIntroduction = sectionIndex === 0 || section.title === 'Choose a lab configuration';
          return <div className={`program-detail-section program-detail-section-nested${fullWidthIntroduction ? ' program-practical-introduction' : ''}`} key={section.title}><div className="program-detail-section-heading"><div><h3>{section.title}</h3><p>{section.text}</p></div></div><div className={`program-detail-cards ${section.items.length === 3 ? 'program-detail-cards-three' : ''}`}>{section.items.map((item) => <article className="program-detail-card" key={item.title}><h4>{item.title}</h4><p>{item.detail}</p></article>)}</div></div>;
        })}
      </section>
      <section className="program-flow-section"><ProgramSectionHeading label="WHAT LEARNERS GAIN" title="Program outcomes" text={`Learning goals are adapted to the audience and the ${college ? 'institution’s' : 'school’s'} context.`} /><ul className="program-outcome-grid">{program.outcomes.map((outcome) => <li key={outcome}><Check size={17} />{outcome}</li>)}</ul></section>
      <section className="program-flow-section"><ProgramSectionHeading label="THE LEARNING EXPERIENCE" title="Traditional learning vs. Stackenzo" text="A practical approach that gives learners an active role in understanding the ideas they explore." /><div className="comparison-table"><div className="comparison-head"><span>TRADITIONAL APPROACH</span><span>STACKENZO APPROACH</span></div>{content.comparison.map(([traditional, stackenzo]) => <div className="comparison-row" key={traditional}><p><span className="comparison-mobile-label">TRADITIONAL</span>{traditional}</p><p><span className="comparison-mobile-label">STACKENZO</span>{stackenzo}</p></div>)}</div></section>
      <section className="program-flow-section"><ProgramSectionHeading label="WHO IT’S FOR" title="Target audience" text={program.audience} /><ul className="audience-list">{content.audience.map((item) => <li key={item}><span><Check size={15} /></span>{item}</li>)}</ul></section>
      <section className="program-flow-section program-gallery-section"><ProgramSectionHeading label="IN THE MAKING" title="Program gallery" text="Gallery topics are drawn from this program brief. Approved Stackenzo session photographs can be added here." /><ProgramGallery items={content.gallery} images={galleryImages} /><p className="gallery-disclaimer">Illustrative imagery · Replace with approved Stackenzo program photographs.</p></section>
      <section className="program-flow-section program-partners"><ProgramSectionHeading label="WORKING TOGETHER" title={college ? 'College & university partners' : 'School & institutional partners'} text={content.partnerText} /><div className="partner-logo-note"><div className="partner-note-mark">S<span>.</span></div><div><strong>Partner showcase</strong><p>Approved {college ? 'college and university' : 'school and institutional'} logos will be featured here when supplied.</p></div><a href="#registration">Discuss an institutional partnership <ArrowRight size={15} /></a></div></section>
      <section className="program-flow-section program-registration" id="registration"><div><ProgramSectionHeading label="START A CONVERSATION" title={content.enquiryTitle} text={content.enquiryText} /><p className="registration-format"><span>FORMAT</span>{program.format}</p></div><ProgramEnquiryForm program={program} content={content} /></section>
<<<<<<< HEAD
      <section className="program-final-cta"><div><Eyebrow>Learn · Build · Inspire</Eyebrow><h2>Ready to bring this to your <em>{college ? 'institution?' : 'school?'}</em></h2><p>Start with a conversation about your learners, goals, and program requirements.</p></div><a className="button button-accent" href="#registration">{content.submitLabel} <ArrowUpRight size={16} /></a></section>
=======
      <section className="program-final-cta"><div><Eyebrow>Learn · Build · Innovate</Eyebrow><h2>Ready to bring this to your <em>{college ? 'institution?' : 'school?'}</em></h2><p>Start with a conversation about your learners, goals, and program requirements.</p></div><a className="button button-accent" href="#registration">{content.submitLabel} <ArrowUpRight size={16} /></a></section>
>>>>>>> 02ec29d87654c87c468c9aece07749fdb13c720f
    </section>
    <Contact selectedProgram={program.title} />
  </main><Footer detail /></>;
}
function ProgramGallery({ items, images }: { items: string[]; images: string[] }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [autoplay, setAutoplay] = useState(false);
  const reduceMotion = useReducedMotion();
  useEffect(() => { if (!reduceMotion) setAutoplay(true); }, [reduceMotion]);
  useEffect(() => { updateIndex(); window.addEventListener('resize', updateIndex); return () => window.removeEventListener('resize', updateIndex); }, []);
  const maxIndex = () => {
    const track = trackRef.current;
    if (!track) return items.length - 1;
    const first = track.children[0] as HTMLElement | undefined;
    if (!first) return 0;
    const gap = Number.parseFloat(getComputedStyle(track).columnGap) || 0;
    const step = first.offsetWidth + gap;
    const visible = step ? Math.max(1, Math.floor((track.clientWidth + gap) / step)) : 1;
    return Math.max(0, items.length - visible);
  };
  const goTo = (requested: number, wrap = false) => {
    const track = trackRef.current;
    if (!track) return;
    const max = maxIndex();
    const index = wrap ? (requested > max ? 0 : requested < 0 ? max : requested) : Math.min(max, Math.max(0, requested));
    const card = track.children[index] as HTMLElement | undefined;
    if (!card) return;
    track.scrollTo({ left: card.offsetLeft - track.offsetLeft, behavior: reduceMotion ? 'auto' : 'smooth' });
    setActiveIndex(index);
  };
  useEffect(() => {
    if (!autoplay || reduceMotion) return;
    const timer = window.setInterval(() => goTo(activeIndex + 1, true), 4600);
    return () => window.clearInterval(timer);
  }, [activeIndex, autoplay, reduceMotion]);
  function updateIndex() {
    const track = trackRef.current;
    if (!track) return;
    const cards = [...track.children] as HTMLElement[];
    const nearest = cards.reduce((best, card, index) => Math.abs(card.offsetLeft - track.offsetLeft - track.scrollLeft) < Math.abs(cards[best].offsetLeft - track.offsetLeft - track.scrollLeft) ? index : best, 0);
    setActiveIndex(Math.min(maxIndex(), nearest));
  }
  return <div className="program-carousel" role="region" aria-roledescription="carousel" aria-label="Program photo carousel">
    <div className="program-gallery-grid" ref={trackRef} onScroll={updateIndex} aria-live="off" tabIndex={0} onKeyDown={(event) => { if (event.key === 'ArrowRight') goTo(activeIndex + 1); if (event.key === 'ArrowLeft') goTo(activeIndex - 1); }}>{items.map((item, index) => <figure className="program-gallery-card" key={item} role="group" aria-roledescription="slide" aria-label={`${index + 1} of ${items.length}: ${item}`}><img src={photo(images[index], 900)} alt="" loading="lazy" /><figcaption><strong>{item}</strong></figcaption></figure>)}</div>
    <div className="program-carousel-controls"><button type="button" aria-label="Previous gallery image" onClick={() => goTo(activeIndex - 1)} disabled={activeIndex === 0}><ArrowRight className="carousel-previous-icon" size={16} /></button><button className="carousel-autoplay" type="button" aria-label={autoplay ? 'Pause gallery autoplay' : 'Play gallery autoplay'} aria-pressed={autoplay} onClick={() => setAutoplay(!autoplay)}>{autoplay ? <Pause size={14} /> : <Play size={14} />}</button><button type="button" aria-label="Next gallery image" onClick={() => goTo(activeIndex + 1)} disabled={activeIndex >= maxIndex()}><ArrowRight size={16} /></button></div>
  </div>;
}
function ProgramSectionHeading({ label, title, text }: { label: string; title: string; text?: string }) {
  return <div className="program-flow-heading"><div className="program-flow-step"><i>{label}</i></div><div><h2>{title}</h2>{text && <p>{text}</p>}</div></div>;
}
function ProgramEnquiryForm({ program, content }: { program: { title: string }; content: ProgramPageContent }) {
  const [mailto, setMailto] = useState('');
  const [message, setMessage] = useState('');
  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = [...new FormData(event.currentTarget).entries()].map(([key, value]) => `${key.replace(/([A-Z])/g, ' $1')}: ${String(value)}`);
    const contactEmail = String(new FormData(event.currentTarget).get('email') || '');
    const subject = encodeURIComponent(`${program.title} enquiry`);
    const body = encodeURIComponent(`Program: ${program.title}\nReply email: ${contactEmail}\n\n${values.join('\n')}`);
    setMailto(`mailto:hello@stackenzo.com?subject=${subject}&body=${body}`);
    setMessage('Your enquiry draft is ready. It will be sent only if you choose Send in your email app.');
  }
  return <form className="program-enquiry-form" onSubmit={submit}><div className="program-form-grid">{content.fields.map((field) => <label className={field.wide ? 'program-field-wide' : ''} key={field.name}>{field.label}{field.kind === 'textarea' ? <textarea name={field.name} rows={3} required={!field.optional} placeholder={field.placeholder ?? 'Tell us a little more…'} /> : field.kind === 'select' ? <span className="select-wrap"><select name={field.name} required={!field.optional} defaultValue={field.defaultValue ?? ''}><option value="" disabled>Select an option</option>{field.options?.map((option) => <option key={option}>{option}</option>)}</select><ChevronDown size={16} /></span> : <input name={field.name} type={field.kind ?? 'text'} required={!field.optional} placeholder={field.placeholder} />}</label>)}</div><div className="form-submit-row"><button className="button button-light" type="submit">{content.submitLabel} <ArrowUpRight size={16} /></button><span>Opens a draft addressed to Stackenzo. Nothing is sent from this page.</span></div>{message && <div className="form-status" role="status"><Check size={16} />{message} <a href={mailto}>Open email draft <ArrowUpRight size={14} /></a></div>}</form>;
}
function CourseCatalogue() {
  return <section className="catalogue section-wrap" id="courses"><SectionHeading eyebrow="Learn · Explore · Practice · Build" title={<>Courses for the<br /><em>real world.</em></>} text="Choose a technology area to see the courses available within it." />
    <div className="course-category-directory">{courseCategories.map((category, index) => <Reveal key={category.slug} delay={index % 3 * .04}><a className="course-category-link" href={`/courses/${category.slug}`}><span className="course-category-icon">{category.icon}</span><span className="course-category-name">{category.title}</span><span className="course-category-count">{category.courses.length} COURSES</span><ArrowRight className="course-category-arrow" size={16} /></a></Reveal>)}</div>
    <p className="course-category-note">Course availability and delivery mode depend on the chosen subject and institution’s requirements.</p>
  </section>;
}
function ProgramDirectoryPage({ college = false }: { college?: boolean }) {
  const programs = college ? collegePrograms : schoolPrograms;
  const title = college ? 'College Programs' : 'School Programs';
  const reduce = useReducedMotion();
  const directoryRef = useRef<HTMLElement>(null);
  const { scrollYProgress: directoryProgress } = useScroll({ target: directoryRef, offset: ['start end', 'end start'] });
  const parallaxBack = useTransform(directoryProgress, [0, 1], [130, -130]);
  const description = college
    ? 'Industry-oriented learning for college students: explore technical training, internships, hackathons, and faculty development.'
    : 'Hands-on technology experiences that help school students explore, make, and understand the world around them.';
  useEffect(() => { document.title = `${title} | Stackenzo EdTech`; return () => { document.title = 'Stackenzo EdTech | Robotics, AI and Practical Technology Learning'; }; }, [title]);
  return <><Header detail /><main className={`directory-page ${college ? 'college-programs-directory' : 'school-programs-directory'}`}>
<<<<<<< HEAD
    <section className={`program-detail-hero directory-hero ${college ? 'college-directory-hero' : 'school-directory-hero'}`}><FloatingTech /><div className="section-wrap program-detail-hero-inner"><a className="program-back-link" href="/#home"><ArrowRight size={15} /> Stackenzo home</a><div className="program-detail-copy"><Eyebrow>Stackenzo · practical technology learning</Eyebrow><h1>{title}</h1><p className="program-detail-tagline">{college ? 'Learn deeply. Build confidently. Prepare for what’s next.' : 'Discover technology. Make ideas real. Learn by doing.'}</p><p className="program-detail-description">{description}</p><a className="button button-accent" href="#program-directory">Explore {college ? 'college' : 'school'} programs <ArrowDown size={15} /></a></div>{college ? <><CollegeInnovationVisual /><div className="college-hero-story"><div className="college-story-intro"><Eyebrow>Applied learning</Eyebrow><h2>From knowledge<br />to <em>impact.</em></h2><p>College programs connect technical learning with projects, collaboration, and the work ahead.</p></div><div className="college-story-list"><Reveal scrollDepth delay={.04}><article className="college-story-step"><div><h3>Explore</h3><p>See how emerging technologies connect with your field and future opportunities.</p></div></article></Reveal><Reveal scrollDepth delay={.1}><article className="college-story-step"><div><h3>Apply</h3><p>Build practical skills through technical workshops, projects, and internships.</p></div></article></Reveal><Reveal scrollDepth delay={.16}><article className="college-story-step"><div><h3>Collaborate</h3><p>Work with peers, mentors, and faculty to solve challenges through hackathons.</p></div></article></Reveal><Reveal scrollDepth delay={.22}><article className="college-story-step"><div><h3>Grow</h3><p>Share expertise and support better learning through faculty development.</p></div></article></Reveal></div><a className="college-story-link" href="#program-directory">See all five college programs <ArrowDown size={15} /></a></div></> : <><SchoolRoverVisual /><div className="school-hero-story"><div className="school-story-intro"><Eyebrow>Learning by doing</Eyebrow><h2>From curiosity<br />to <em>creation.</em></h2><p>School programs turn big ideas into practical experiences students can explore together.</p></div><div className="school-story-list"><Reveal scrollDepth delay={.04}><article className="school-story-step"><div><h3>Explore</h3><p>Discover AI, robotics, electronics, and the technology shaping everyday life.</p></div></article></Reveal><Reveal scrollDepth delay={.1}><article className="school-story-step"><div><h3>Build</h3><p>Work with real components, simple code, and hands-on STEM activities.</p></div></article></Reveal><Reveal scrollDepth delay={.16}><article className="school-story-step"><div><h3>Test and improve</h3><p>Try ideas, learn from what happens, and make each project work better.</p></div></article></Reveal><Reveal scrollDepth delay={.22}><article className="school-story-step"><div><h3>Share what you made</h3><p>Explain the thinking behind a project and show how it works.</p></div></article></Reveal></div><a className="school-story-link" href="#program-directory">See all six school programs <ArrowDown size={15} /></a></div></>}</div></section>
=======
    <section className={`program-detail-hero directory-hero ${college ? 'college-directory-hero' : 'school-directory-hero'}`}><div className="section-wrap program-detail-hero-inner"><a className="program-back-link" href="/#home"><ArrowRight size={15} /> Stackenzo home</a><div className="program-detail-copy"><Eyebrow>Stackenzo · practical technology learning</Eyebrow><h1>{title}</h1><p className="program-detail-tagline">{college ? 'Learn deeply. Build confidently. Prepare for what’s next.' : 'Discover technology. Make ideas real. Learn by doing.'}</p><p className="program-detail-description">{description}</p><a className="button button-accent" href="#program-directory">Explore {college ? 'college' : 'school'} programs <ArrowDown size={15} /></a></div>{college ? <><CollegeInnovationVisual /><div className="college-hero-story"><div className="college-story-intro"><Eyebrow>Applied learning</Eyebrow><h2>From knowledge<br />to <em>impact.</em></h2><p>College programs connect technical learning with projects, collaboration, and the work ahead.</p></div><div className="college-story-list"><Reveal scrollDepth delay={.04}><article className="college-story-step"><div><h3>Explore</h3><p>See how emerging technologies connect with your field and future opportunities.</p></div></article></Reveal><Reveal scrollDepth delay={.1}><article className="college-story-step"><div><h3>Apply</h3><p>Build practical skills through technical workshops, projects, and internships.</p></div></article></Reveal><Reveal scrollDepth delay={.16}><article className="college-story-step"><div><h3>Collaborate</h3><p>Work with peers, mentors, and faculty to solve challenges through hackathons.</p></div></article></Reveal><Reveal scrollDepth delay={.22}><article className="college-story-step"><div><h3>Grow</h3><p>Share expertise and support better learning through faculty development.</p></div></article></Reveal></div><a className="college-story-link" href="#program-directory">See all five college programs <ArrowDown size={15} /></a></div></> : <><SchoolRoverVisual /><div className="school-hero-story"><div className="school-story-intro"><Eyebrow>Learning by doing</Eyebrow><h2>From curiosity<br />to <em>creation.</em></h2><p>School programs turn big ideas into practical experiences students can explore together.</p></div><div className="school-story-list"><Reveal scrollDepth delay={.04}><article className="school-story-step"><div><h3>Explore</h3><p>Discover AI, robotics, electronics, and the technology shaping everyday life.</p></div></article></Reveal><Reveal scrollDepth delay={.1}><article className="school-story-step"><div><h3>Build</h3><p>Work with real components, simple code, and hands-on STEM activities.</p></div></article></Reveal><Reveal scrollDepth delay={.16}><article className="school-story-step"><div><h3>Test and improve</h3><p>Try ideas, learn from what happens, and make each project work better.</p></div></article></Reveal><Reveal scrollDepth delay={.22}><article className="school-story-step"><div><h3>Share what you made</h3><p>Explain the thinking behind a project and show how it works.</p></div></article></Reveal></div><a className="school-story-link" href="#program-directory">See all six school programs <ArrowDown size={15} /></a></div></>}</div></section>
>>>>>>> 02ec29d87654c87c468c9aece07749fdb13c720f
    <section ref={directoryRef} className={`directory-content section-wrap ${college ? '' : 'school-programs-parallax-section'}`} id="program-directory">
      {!college && <motion.div className="school-parallax-backdrop" style={reduce ? undefined : { y: parallaxBack }} aria-hidden="true"><span>SCHOOL</span><i>LEARN · BUILD · INSPIRE</i></motion.div>}
      <div className={college ? 'college-programs-parallax-content' : 'school-programs-parallax-content'}>
        {college ? <SectionHeading eyebrow="For colleges and universities" title={<>Programs designed<br />for <em>college.</em></>} text="Choose a program to see its format, learning flow, outcomes, audience, gallery, and registration details." /> : <SectionHeading eyebrow="For schools and young learners" title={<>Programs designed<br />for <em>school.</em></>} text="Choose a program to see its format, learning flow, outcomes, audience, gallery, and registration details." />}
        <div className={`directory-program-grid ${college ? 'college-program-feature-list' : 'school-program-feature-list'}`}>{programs.map((program, index) => {
          const card = <article className={`directory-program-card ${college ? 'college-feature-card' : 'school-feature-card'}`}>
            <div className={`school-feature-image ${college ? 'college-feature-image' : ''}`}><img src={photo((college ? collegeProgramImages[program.slug]?.image : schoolProgramImages[program.slug]?.image) ?? 'photo-1581092160562-40aa08e78837', 900)} alt={(college ? collegeProgramImages[program.slug]?.alt : schoolProgramImages[program.slug]?.alt) ?? `${program.title} learning activity`} loading="lazy" decoding="async" /></div>
            <div className={`school-feature-copy ${college ? 'college-feature-copy' : ''}`}>
              <div className="directory-program-top"><i>{program.icon}</i></div>
              <h2>{program.title}</h2><p className="directory-program-tagline">{program.tagline}</p><p className="directory-program-description">{program.description}</p>
              <div className="directory-program-meta"><span><small>FOR</small>{program.audience}</span><span><small>FORMAT</small>{program.format}</span></div>
              <ul className="directory-program-topics">{program.sections.flatMap((section) => section.items.map((item) => item.title)).slice(0, 3).map((topic) => <li key={topic}>{topic}</li>)}</ul>
              <a className="directory-program-link" href={`/${college ? 'college-programs' : 'school-programs'}/${program.slug}`}>View full program <ArrowUpRight size={16} /></a>
            </div>
          </article>;
          return <motion.div key={program.slug} className={`school-feature-reveal ${index % 2 ? 'is-reversed' : ''}`} initial={reduce ? false : { opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: .12 }} transition={{ duration: .8, ease: [.5, 0, 0, 1] }}>{card}</motion.div>;
        })}</div>
      <div className="directory-bottom-cta"><div><Eyebrow>Plan a learning experience</Eyebrow><h2>Have a group in mind?</h2><p>Share the institution, learners, and technology goals. We can help you find the right program.</p></div><a className="button button-accent" href="#contact">Enquire with Stackenzo <ArrowUpRight size={16} /></a></div>
      </div>
    </section><Contact />
  </main><Footer detail /></>;
}
function CourseDirectoryPage() {
  useEffect(() => { document.title = 'Courses | Stackenzo EdTech'; return () => { document.title = 'Stackenzo EdTech | Robotics, AI and Practical Technology Learning'; }; }, []);
  return <><Header detail /><main className="directory-page">
<<<<<<< HEAD
    <section className="program-detail-hero directory-hero course-directory-hero"><FloatingTech /><div className="section-wrap program-detail-hero-inner">
=======
    <section className="program-detail-hero directory-hero course-directory-hero"><div className="section-wrap program-detail-hero-inner">
>>>>>>> 02ec29d87654c87c468c9aece07749fdb13c720f
      <a className="program-back-link" href="/#home"><ArrowRight size={15} /> Stackenzo home</a>
      <div className="program-detail-copy"><Eyebrow>Stackenzo · practical skills and projects</Eyebrow><h1>Courses</h1><p className="program-detail-tagline">Build your skills, one real project at a time.</p><p className="program-detail-description">Explore 11 technology areas, from AI and robotics to electronics, software, and Industry 4.0. Open a category to see its course options and learning details.</p><a className="button button-accent" href="#course-categories">Browse course areas <ArrowDown size={15} /></a></div>
      <CourseLearningVisual />
      <div className="course-hero-story"><div className="course-story-intro"><Eyebrow>Learning through practice</Eyebrow><h2>From curiosity<br />to <em>capability.</em></h2><p>Courses connect emerging technologies with the practical skills to make ideas work.</p></div><div className="course-story-list"><Reveal scrollDepth delay={.04}><article className="course-story-step"><div><h3>Explore</h3><p>Choose a path in AI, robotics, software, or another technology area.</p></div></article></Reveal><Reveal scrollDepth delay={.1}><article className="course-story-step"><div><h3>Understand</h3><p>Build strong foundations in concepts, tools, and working principles.</p></div></article></Reveal><Reveal scrollDepth delay={.16}><article className="course-story-step"><div><h3>Build</h3><p>Apply what you learn through guided practice and real projects.</p></div></article></Reveal><Reveal scrollDepth delay={.22}><article className="course-story-step"><div><h3>Move forward</h3><p>Grow your confidence, project experience, and readiness for industry.</p></div></article></Reveal></div><a className="course-story-link" href="#course-categories">Explore all 11 course areas <ArrowDown size={15} /></a></div>
    </div></section>
    <div id="course-categories" className="directory-course-list"><CourseCatalogue /></div><section className="directory-bottom-cta section-wrap"><div><Eyebrow>Find your next step</Eyebrow><h2>Need help choosing?</h2><p>Tell us what you want to learn, and Stackenzo can help identify a suitable course.</p></div><a className="button button-accent" href="#contact">Ask about courses <ArrowUpRight size={16} /></a></section><Contact />
  </main><Footer detail /></>;
}
function CourseCategoryPage({ category }: { category: CourseCategory }) {
  useEffect(() => { document.title = `${category.title} Courses | Stackenzo EdTech`; return () => { document.title = 'Stackenzo EdTech | Robotics, AI and Practical Technology Learning'; }; }, [category.title]);
  useEffect(() => {
    if (CSS.supports('animation-timeline: view()')) return;
    const root = document.querySelector('.course-category-detail');
    if (!root) return;
    const textItems = [...root.querySelectorAll<HTMLElement>('.program-detail-tagline, .program-flow-heading h2, .program-flow-heading p')];
    const cardItems = [...root.querySelectorAll<HTMLElement>('.course-track-card, .program-detail-card, .audience-list li, .course-mode-note, .program-enquiry-form, .program-final-cta')];
    let frame = 0;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const viewport = window.innerHeight || 1;
        const progressFor = (item: HTMLElement, span: number) => Math.max(0, Math.min(1, (viewport - item.getBoundingClientRect().top) / span));
        textItems.forEach((item) => { const progress = progressFor(item, viewport * .7); item.style.translate = `0 ${(1 - progress) * 128}px`; });
        cardItems.forEach((item) => { const progress = progressFor(item, viewport * .7); item.style.translate = `0 ${(1 - progress) * 80}px`; item.style.scale = String(.97 + progress * .03); });
      });
    };
    update(); window.addEventListener('scroll', update, { passive: true }); window.addEventListener('resize', update);
    return () => { cancelAnimationFrame(frame); window.removeEventListener('scroll', update); window.removeEventListener('resize', update); [...textItems, ...cardItems].forEach((item) => { item.style.removeProperty('translate'); item.style.removeProperty('scale'); }); };
  }, []);
  const registration: ProgramPageContent = {
    comparison: [], audience: [], gallery: [], partnerText: '',
    enquiryTitle: 'Start your technical learning journey',
    enquiryText: `Register your interest in ${category.title}. The Stackenzo team can help identify suitable courses based on your interests and learning requirements.`,
    submitLabel: 'Register interest',
    fields: [
      { name: 'student', label: 'Student name', placeholder: 'Your full name' },
      { name: 'email', label: 'Email address', kind: 'email', placeholder: 'you@example.com' },
      { name: 'mobile', label: 'Mobile number', kind: 'tel', placeholder: '+91 …' },
      { name: 'institution', label: 'College / institution name', placeholder: 'Your institution' },
      { name: 'department', label: 'Department / branch', placeholder: 'e.g. CSE, ECE, Mechanical' },
      { name: 'year', label: 'Year of study', placeholder: 'e.g. II year' },
      { name: 'category', label: 'Course category', kind: 'select', options: courseCategories.map((item) => item.title), defaultValue: category.title },
      { name: 'course', label: 'Interested course', kind: 'select', options: [...category.courses, 'Help me choose'], optional: true },
      { name: 'mode', label: 'Preferred learning mode', kind: 'select', options: ['Online', 'Offline', 'Open to discussion'] },
      { name: 'message', label: 'Message / additional requirements', kind: 'textarea', optional: true, wide: true },
    ],
  };
  const learningSteps = [
    ['Learn', 'Understand fundamentals and technical concepts.'],
    ['Explore', 'Get familiar with the relevant tools, software, hardware, and technologies.'],
    ['Practice', 'Work through guided exercises and practical activities.'],
    ['Implement', 'Apply concepts to relevant use cases.'],
    ['Develop', 'Build projects, applications, and working solutions.'],
  ];
  return <><Header detail /><main className="program-detail program-detail--scroll-reveal course-category-detail">
<<<<<<< HEAD
    <section className="program-detail-hero"><FloatingTech /><div className="section-wrap program-detail-hero-inner"><a className="program-back-link" href="/#courses"><ArrowRight size={15} /> All course categories</a><div className="program-detail-copy"><Eyebrow>Stackenzo course category</Eyebrow><h1>{category.title}</h1><p className="program-detail-description">{category.description}</p><a className="button button-accent" href="#course-list">Explore the courses <ArrowDown size={15} /></a><p className="program-detail-tagline course-category-bottom-tagline">Learn technology. Gain practical skills. Build real-world projects.</p></div><DetailAnimatedArt slug={category.slug} label={category.title} group="courses" icon={category.icon} /></div></section>
=======
    <section className="program-detail-hero"><div className="section-wrap program-detail-hero-inner"><a className="program-back-link" href="/#courses"><ArrowRight size={15} /> All course categories</a><div className="program-detail-copy"><Eyebrow>Stackenzo course category</Eyebrow><h1>{category.title}</h1><p className="program-detail-description">{category.description}</p><a className="button button-accent" href="#course-list">Explore the courses <ArrowDown size={15} /></a><p className="program-detail-tagline course-category-bottom-tagline">Learn technology. Gain practical skills. Build real-world projects.</p></div><DetailAnimatedArt slug={category.slug} label={category.title} group="courses" icon={category.icon} /></div></section>
>>>>>>> 02ec29d87654c87c468c9aece07749fdb13c720f
    <section className="program-flow section-wrap" aria-label={`${category.title} course details`}>
      <section className="program-flow-section"><ProgramSectionHeading label="ABOUT THIS AREA" title="A practical introduction" text={`${category.description} Courses are designed around hands-on practice, demonstrations, guided exercises, relevant tools, and projects.`} /><p className="course-mode-note">Courses are available online and offline, depending on the course requirements.</p></section>
      <section className="program-flow-section" id="course-list"><ProgramSectionHeading label="COURSES IN THIS CATEGORY" title="Explore the course list" text="Choose a course to discuss with Stackenzo. The category below contains the course titles from the supplied outline." /><div className="course-track-grid">{category.courses.map((course) => <article className="course-track-card" key={course}><h3>{course}</h3><ArrowUpRight size={16} /></article>)}</div></section>
      <section className="program-flow-section"><ProgramSectionHeading label="HOW YOU LEARN" title="Practice at every step" text="Course activities depend on the selected subject and may include programming, tools, simulation, hardware, circuits, testing, debugging, and project implementation." /><div className="course-learning-grid">{learningSteps.map(([title, text]) => <article className="program-detail-card" key={title}><h3>{title}</h3><p>{text}</p></article>)}</div></section>
      <section className="program-flow-section"><ProgramSectionHeading label="WHO IT’S FOR" title="Built for learners" text="Course options are intended for learners seeking practical technical skills and real-world technology experience." /><ul className="audience-list">{['B.Tech and engineering students.', 'Diploma students.', 'Undergraduate college students.', 'Students interested in programming, software, electronics, robotics, embedded systems, and emerging technologies.'].map((item) => <li key={item}><span><Check size={15} /></span>{item}</li>)}</ul></section>
      <section className="program-flow-section program-registration" id="registration"><div><ProgramSectionHeading label="COURSE ENQUIRY" title={registration.enquiryTitle} text={registration.enquiryText} /><p className="registration-format"><span>LEARNING MODES</span>Online · Offline (depending on course requirements)</p></div><ProgramEnquiryForm program={{ title: category.title }} content={registration} /></section>
      <section className="program-final-cta"><div><Eyebrow>Learn · Explore · Practice · Develop</Eyebrow><h2>Find the course that fits your <em>next step.</em></h2><p>Tell us what you’re interested in, and we’ll help you identify a suitable course.</p></div><a className="button button-accent" href="#registration">Register interest <ArrowUpRight size={16} /></a></section>
    </section>
    <Contact selectedProgram={category.title} />
  </main><Footer detail /></>;
}
function AnimatedCount({ value, suffix = '+' }: { value: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: .6 });
  const reduceMotion = useReducedMotion();
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!inView) return;
    if (reduceMotion) { setCount(value); return; }
    let frame = 0;
    const start = performance.now();
    const duration = 1500;
    const tick = (now: number) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 4);
      setCount(Math.round(value * eased));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [inView, reduceMotion, value]);
  const spokenCount = `${value.toLocaleString()}${suffix === '+' ? ' plus' : suffix ? ` ${suffix}` : ''}`;
  return <span ref={ref} aria-label={spokenCount}>{count.toLocaleString()}{suffix && <span aria-hidden="true">{suffix}</span>}</span>;
}
function Impact() {
  const stats = [
    { value: projectImpactNumbers.students, label: 'Students trained', note: 'Empowering future innovators', icon: <Users /> },
    { value: projectImpactNumbers.projects, label: 'Projects delivered', note: 'Successful implementations', icon: <PackageCheck /> },
    { value: 80, label: 'Workshops conducted', note: 'Hands-on learning experiences', icon: <BriefcaseBusiness /> },
    { value: 3000, label: 'Community members', note: 'Growing tech community', icon: <Globe2 /> },
  ];
  return <section className="impact" id="impact"><div className="impact-inner section-wrap"><Reveal><div className="impact-heading"><span className="impact-eyebrow">Company impact</span><h2>Our Impact in Numbers</h2><p>Learning experiences that grow into projects, confidence, and community.</p></div></Reveal><div className="impact-grid">{stats.map((stat, index) => <Reveal key={stat.label} delay={index * .08}><article className="impact-card"><div className="impact-icon">{stat.icon}</div><strong className="impact-value"><AnimatedCount value={stat.value} /></strong><span className="impact-label">{stat.label}</span><p>{stat.note}</p></article></Reveal>)}</div></div></section>;
}
function VisionMission() {
  return <section className="vision-mission section-wrap" id="vision-mission"><Reveal><SectionHeading eyebrow="Why we do this" title={<>A future shaped<br />by <em>curiosity.</em></>} text="We bring education, research, and emerging technology together through practical learning and real-world implementation." /></Reveal><div className="vm-grid"><Reveal><article className="vm-card vm-vision"><div className="vm-icon"><Eye /></div><span className="vm-kicker">OUR VISION</span><h3>Make innovation<br /><em>within reach.</em></h3><p>To become an innovation-driven technology ecosystem where research and education create meaningful impact—and learners can turn curiosity into capability.</p></article></Reveal><Reveal delay={.12}><article className="vm-card vm-mission"><div className="vm-icon"><Target /></div><span className="vm-kicker">OUR MISSION</span><h3>Learn by doing.<br /><em>Build for reality.</em></h3><p>Bridge academic learning and industry needs through practical projects, emerging technologies, and thoughtful collaboration that prepares people for a changing world.</p></article></Reveal></div><div className="vm-signature"><Lightbulb size={16} /><span>Learn · Build · Inspire</span></div></section>;
}
function Team() {
  const members = [
    { name: 'Syamanth Vishnu Thummalapalli', role: 'Founder', bio: 'Sets the direction for Stackenzo’s innovation and technology work.', initials: 'SV', tone: 'team-blue' },
    { name: 'Cyril David', role: 'Deputy EdTech', bio: 'Leads research and development initiatives, turning ideas into working solutions.', initials: 'CD', tone: 'team-cyan' },
  ];
  return <section className="team section-wrap" id="team"><Reveal><SectionHeading eyebrow="People behind the work" title={<>Meet the<br /><em>team.</em></>} text="A small team connecting technology, research, and hands-on learning." /></Reveal><div className="team-grid">{members.map((member, index) => <Reveal key={member.name} delay={index * .1}><article className="team-card"><div className={`team-portrait ${member.tone}`} aria-hidden="true"><span>{member.initials}</span><i /><b /></div><div className="team-info"><span className="team-kicker">STACKENZO · LEADERSHIP</span><h3>{member.name}</h3><span className="team-role">{member.role}</span><p>{member.bio}</p></div></article></Reveal>)}</div></section>;
}
function AboutPage() {
  useEffect(() => { document.title = 'About Stackenzo | Practical Technology Learning'; }, []);
  return <><Header detail /><main className="about-page">
    <section className="about-intro section-wrap"><div className="about-intro-copy"><Eyebrow>About Stackenzo</Eyebrow><h1>Learning that turns<br />curiosity into <em>capability.</em></h1><p>Stackenzo brings education, research, and emerging technology together through practical learning and real-world implementation. We help learners explore ideas, work with technology, and build with purpose.</p><a className="button button-accent" href="/#programs">Explore our programs <ArrowUpRight size={16} /></a></div><div className="about-intro-image"><img src="/assets/hero-students-edtech.png" alt="Students and an educator collaborating on a robotics project" /></div></section>
    <VisionMission /><Team />
    <section className="about-next-step section-wrap"><div><Eyebrow>Learn · Build · Inspire</Eyebrow><h2>Make room for<br /><em>what’s possible.</em></h2></div><a className="button button-light" href="#contact">Start a conversation <ArrowUpRight size={16} /></a></section>
    <Contact />
  </main><Footer detail /></>;
}
function OfficialPhoneLinks({ className = '' }: { className?: string }) {
  const phoneNumber = contactConfig.phoneNumber;
  const phoneDigits = phoneNumber?.replace(/\D/g, '');
  if (!phoneNumber || !phoneDigits) return null;
  const callNumber = phoneNumber.replace(/[^\d+]/g, '');
  return <span className={className}><a href={`tel:${callNumber}`}>{phoneNumber} <ArrowUpRight size={14} /></a><a href={`https://wa.me/${phoneDigits}`} target="_blank" rel="noreferrer">WhatsApp <ArrowUpRight size={14} /></a></span>;
}
function Contact({ selectedProgram }: { selectedProgram?: string }) {
  const [message, setMessage] = useState(''); const [mailto, setMailto] = useState('');
  const requestedProgram = selectedProgram || new URLSearchParams(window.location.search).get('program') || '';
  function submit(event: React.FormEvent<HTMLFormElement>) { event.preventDefault(); const form = new FormData(event.currentTarget); const name = String(form.get('name') || '').trim(); const email = String(form.get('email') || '').trim(); const subject = encodeURIComponent(`Program enquiry — ${name}`); const body = encodeURIComponent(`Name: ${name}\nEmail: ${email}\nMobile: ${form.get('phone')}\nOrganization: ${form.get('organization')}\nOrganization type: ${form.get('type')}\nInterested program: ${form.get('program')}\n\n${form.get('message')}`); setMailto(`mailto:hello@stackenzo.com?subject=${subject}&body=${body}`); setMessage('Your email draft is ready. It will be sent only if you choose Send in your email app.'); }
  return <section className="contact section-wrap" id="contact"><div className="contact-intro"><Eyebrow>Start a conversation</Eyebrow><h2>Let’s build the<br />next generation of<br /><em>innovators.</em></h2><p>Discuss a school or college program, a workshop, or a practical technology collaboration.</p><div className="contact-details"><a href="mailto:hello@stackenzo.com">hello@stackenzo.com <ArrowUpRight size={14} /></a><OfficialPhoneLinks className="contact-phone-links" /><span>Nellore, Andhra Pradesh, India</span></div></div>
    <form className="enquiry-form" onSubmit={submit}><div className="form-head"><h3>{requestedProgram ? `Enquire about ${requestedProgram}` : 'Tell us what you’re exploring.'}</h3><p>We’ll point you in the right direction.</p></div><div className="form-grid"><label>Full name<input name="name" autoComplete="name" required placeholder="Your name" /></label><label>Email address<input type="email" name="email" autoComplete="email" required placeholder="you@example.com" /></label><label>Mobile number<input name="phone" type="tel" autoComplete="tel" pattern="[+0-9 ()-]{7,18}" title="Enter a valid phone number" placeholder="+91" /></label><label>Organization name<input name="organization" autoComplete="organization" placeholder="School, college, or company" /></label><label>Organization type<span className="select-wrap"><select name="type" required defaultValue=""><option value="" disabled>Select one</option><option>School</option><option>College</option><option>Individual Student</option><option>Educational Institution</option><option>Other</option></select><ChevronDown size={16} /></span></label><label>Interested program<span className="select-wrap"><select name="program" required defaultValue={requestedProgram}><option value="" disabled>Select a topic</option>{schoolPrograms.map((program) => <option key={program.slug} value={program.title}>{program.title}</option>)}{collegePrograms.map((program) => <option key={program.slug} value={program.title}>{program.title}</option>)}{courseCategories.map((category) => <option key={category.slug} value={category.title}>{category.title} courses</option>)}<option>Workshop or partnership</option></select><ChevronDown size={16} /></span></label><label className="form-wide">What would you like to explore?<textarea name="message" rows={3} required placeholder="A little about your goals, group, or idea…" /></label></div><div className="form-submit-row"><button className="button button-light" type="submit">Prepare enquiry <ArrowUpRight size={16} /></button><span>Opens a draft addressed to Stackenzo. Nothing is sent from this page.</span></div>{message && <div className="form-status" role="status"><Check size={16} />{message} <a href={mailto}>Open email draft <ArrowUpRight size={14} /></a></div>}</form>
  </section>;
}
function Footer({ detail = false }: { detail?: boolean }) {
  const homeHref = (href: string) => href.startsWith('/#') || href.startsWith('/') ? href : detail ? `/${href}` : href;
<<<<<<< HEAD
  return <footer className="footer"><div className="footer-top"><a className="wordmark" href={homeHref('/#home')}><span className="brand-mark">S<span>.</span></span><span>stackenzo<small>EDTECH</small></span></a><p>Learn. Build. Inspire.</p><a className="back-top" href={homeHref('/#home')}>Back to top <ArrowUpRight size={14} /></a></div><div className="footer-main"><div className="footer-location"><span>NELLORE, ANDHRA PRADESH</span><p>Practical learning.<br />Ideas that move.</p></div><div className="footer-links"><div><span>EXPLORE</span><a href="/school-programs">School programs</a><a href="/college-programs">College programs</a><a href="/courses">Courses</a><a href="/#gallery">Gallery</a><a href="#contact">Workshop enquiries</a></div><div><span>STACKENZO</span><a href="/about">About us</a><a href="#contact">Contact</a><OfficialPhoneLinks className="footer-phone-links" /><a href="https://www.stackenzo.com/Privacy" target="_blank" rel="noreferrer">Privacy policy</a><a href="https://www.stackenzo.com/Terms" target="_blank" rel="noreferrer">Terms & conditions</a></div><div><span>FOLLOW</span><a href="https://www.instagram.com/stackenzo" target="_blank" rel="noreferrer">Instagram <ArrowUpRight size={13} /></a><a href="https://www.linkedin.com/company/stackenzo" target="_blank" rel="noreferrer">LinkedIn <ArrowUpRight size={13} /></a><a href="https://www.facebook.com/stackenzo" target="_blank" rel="noreferrer">Facebook <ArrowUpRight size={13} /></a><a href="https://x.com/Stackenzo" target="_blank" rel="noreferrer">X <ArrowUpRight size={13} /></a></div></div></div><div className="footer-bottom"><span>© 2026 Stackenzo EdTech</span><span>Built for the curious.</span><a href="https://www.stackenzo.com" target="_blank" rel="noreferrer">A Stackenzo initiative <ArrowUpRight size={12} /></a></div></footer>;
}
function PossibilityIllustration() {
  return <svg className="partner-illustration" viewBox="0 0 480 360" aria-hidden="true" focusable="false">
    <defs>
      <radialGradient id="partner-art-glow"><stop stopColor="#F25521" stopOpacity=".16" /><stop offset="1" stopColor="#0D542C" stopOpacity="0" /></radialGradient>
      <linearGradient id="partner-art-bulb" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#FFF8D6" /><stop offset="1" stopColor="#FFD184" /></linearGradient>
    </defs>
    <circle className="partner-art-glow" cx="240" cy="170" r="165" fill="url(#partner-art-glow)" />
    <ellipse className="partner-art-orbit" cx="240" cy="177" rx="173" ry="76" transform="rotate(-18 240 177)" />
    <ellipse className="partner-art-orbit partner-art-orbit-inner" cx="240" cy="177" rx="136" ry="59" transform="rotate(25 240 177)" />
    <circle className="partner-art-node partner-art-node-one" cx="86" cy="127" r="6" />
    <circle className="partner-art-node partner-art-node-two" cx="385" cy="225" r="5" />
    <path className="partner-art-spark" d="M336 76v18m-9-9h18" />
    <path className="partner-art-spark partner-art-spark-small" d="M118 207v12m-6-6h12" />
    <g className="partner-art-bulb">
      <path d="M240 55v13m-51 8 9 9m93-9-9 9m-109 37h15m103 0h15" stroke="#F25521" strokeWidth="4" strokeLinecap="round" />
      <path d="M209 118a31 31 0 1 1 62 0c0 12-7 19-14 28-4 5-5 10-5 14h-24c0-4-1-9-5-14-7-9-14-16-14-28Z" fill="url(#partner-art-bulb)" stroke="#0D542C" strokeWidth="3" />
      <path d="M229 165h22m-19 8h16" stroke="#0D542C" strokeWidth="4" strokeLinecap="round" />
      <path d="M230 116c2-9 8-14 16-16" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" />
    </g>
    <g className="partner-art-book">
      <ellipse cx="240" cy="286" rx="119" ry="14" fill="#0D542C" opacity=".1" />
      <path d="M240 258c-29-24-69-30-112-23v48c45-6 81 0 112 22v-47Z" fill="#fff" stroke="#0D542C" strokeWidth="3" strokeLinejoin="round" />
      <path d="M240 258c29-24 69-30 112-23v48c-45-6-81 0-112 22v-47Z" fill="#EDF2EA" stroke="#0D542C" strokeWidth="3" strokeLinejoin="round" />
      <path d="M147 249c26-3 49 1 68 10m-67 8c24-3 44 1 62 8m130-26c-26-3-49 1-68 10m67 8c-24-3-44 1-62 8" fill="none" stroke="#91A995" strokeWidth="3" strokeLinecap="round" />
      <path d="M240 258v47" stroke="#F25521" strokeWidth="3" strokeLinecap="round" />
    </g>
  </svg>;
}
function AppRoutes() {
=======
  return <footer className="footer"><div className="footer-top"><a className="wordmark" href={homeHref('/#home')}><span className="brand-mark">S<span>.</span></span><span>stackenzo<small>EDTECH</small></span></a><p>Learn. Build. Innovate.</p><a className="back-top" href={homeHref('/#home')}>Back to top <ArrowUpRight size={14} /></a></div><div className="footer-main"><div className="footer-location"><span>NELLORE, ANDHRA PRADESH</span><p>Practical learning.<br />Ideas that move.</p></div><div className="footer-links"><div><span>EXPLORE</span><a href="/school-programs">School programs</a><a href="/college-programs">College programs</a><a href="/courses">Courses</a><a href="/#gallery">Gallery</a><a href="#contact">Workshop enquiries</a></div><div><span>STACKENZO</span><a href="/about">About us</a><a href="#contact">Contact</a><OfficialPhoneLinks className="footer-phone-links" /><a href="https://www.stackenzo.com/Privacy" target="_blank" rel="noreferrer">Privacy policy</a><a href="https://www.stackenzo.com/Terms" target="_blank" rel="noreferrer">Terms & conditions</a></div><div><span>FOLLOW</span><a href="https://www.instagram.com/stackenzo" target="_blank" rel="noreferrer">Instagram <ArrowUpRight size={13} /></a><a href="https://www.linkedin.com/company/stackenzo" target="_blank" rel="noreferrer">LinkedIn <ArrowUpRight size={13} /></a><a href="https://www.facebook.com/stackenzo" target="_blank" rel="noreferrer">Facebook <ArrowUpRight size={13} /></a><a href="https://x.com/Stackenzo" target="_blank" rel="noreferrer">X <ArrowUpRight size={13} /></a></div></div></div><div className="footer-bottom"><span>© 2026 Stackenzo EdTech</span><span>Built for the curious.</span><a href="https://www.stackenzo.com" target="_blank" rel="noreferrer">A Stackenzo initiative <ArrowUpRight size={12} /></a></div></footer>;
}
function App() {
>>>>>>> 02ec29d87654c87c468c9aece07749fdb13c720f
  const path = window.location.pathname.replace(/\/+$/, '') || '/';
  if (path === '/about') return <AboutPage />;
  if (path === '/school-programs') return <SceneExperienceProvider><ProgramDirectoryPage /></SceneExperienceProvider>;
  if (path === '/college-programs') return <ProgramDirectoryPage college />;
  if (path === '/courses') return <CourseDirectoryPage />;
  const courseCategory = courseCategories.find((item) => path === `/courses/${item.slug}`);
  if (courseCategory) return <CourseCategoryPage category={courseCategory} />;
  const collegeProgram = collegePrograms.find((item) => path === `/college-programs/${item.slug}`);
  if (collegeProgram) return <ProgramDetailPage program={collegeProgram} level="college" />;
  const program = schoolPrograms.find((item) => path === `/school-programs/${item.slug}`);
  if (program) return <ProgramDetailPage program={program} />;
<<<<<<< HEAD
  return <SceneExperienceProvider><><Header /><main><Hero /><Ticker items={courseCategories.map((category) => category.title)} /><ProgramCards /><Projects /><CourseCatalogue /><Impact /><VisionMission /><Team /><section className="partner-cta"><FloatingTech /><div className="partner-noise" /><PossibilityIllustration /><div className="section-wrap partner-content"><Eyebrow>For schools · colleges · collaborators</Eyebrow><h2>Make room for<br /><em>what’s possible.</em></h2><p>Let’s talk about practical technology learning, workshops, or a partnership with Stackenzo.</p><div><a className="button button-light" href="#contact">Discuss a partnership <ArrowUpRight size={16} /></a><a className="button button-outline" href="#contact">Request program information <ArrowUpRight size={16} /></a></div></div><span className="partner-orbit" /></section><Contact /></main><Footer /></></SceneExperienceProvider>;
}

function App() { return <><SiteEffects /><AppRoutes /></>; }

=======
  return <SceneExperienceProvider><><Header /><main><Hero /><ProgramCards /><Projects /><CourseCatalogue /><Impact /><VisionMission /><Team /><section className="partner-cta"><div className="partner-noise" /><div className="section-wrap partner-content"><Eyebrow>For schools · colleges · collaborators</Eyebrow><h2>Make room for<br /><em>what’s possible.</em></h2><p>Let’s talk about practical technology learning, workshops, or a partnership with Stackenzo.</p><div><a className="button button-light" href="#contact">Discuss a partnership <ArrowUpRight size={16} /></a><a className="button button-outline" href="#contact">Request program information <ArrowUpRight size={16} /></a></div></div><span className="partner-orbit" /></section><Contact /></main><Footer /></></SceneExperienceProvider>;
}

>>>>>>> 02ec29d87654c87c468c9aece07749fdb13c720f
createRoot(document.getElementById('root')!).render(<React.StrictMode><App /></React.StrictMode>);
