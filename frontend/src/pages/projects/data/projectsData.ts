export interface ProjectImage {
  url: string;
  alt: string;
  caption?: string;
}

export interface ProjectReview {
  customerName: string;
  rating: number;
  reviewText: string;
  customerPhoto?: string;
  date?: string;
}

export interface ProjectItem {
  id: string;
  slug: string;
  title: string;
  location: string;
  systemSize: string;
  systemType: string;
  coverImage: string;
  summary: string;
  gallery: ProjectImage[];
  review?: ProjectReview;
}

export const PROJECTS_HERO_BG =
  "/assets/projects/batch1/WhatsApp Image 2026-11-26 at 10.40.04 AM.jpeg";

export const PROJECTS_DATA: ProjectItem[] = [
  {
    id: "proj-1",
    slug: "canning-vale-13kw-solar-battery",
    title: "13.2kW Rooftop Solar & Sungrow Battery",
    location: "Canning Vale, WA",
    systemSize: "13.2kW Solar + 12.8kWh Battery",
    systemType: "Residential Hybrid",
    coverImage:
      "/assets/projects/batch1/WhatsApp Image 2026-11-26 at 10.40.05 AM.jpeg",
    summary:
      "Full Tier-1 N-Type solar array with hybrid inverter and whole-home backup battery installation.",
    gallery: [
      {
        url: "/assets/projects/batch1/WhatsApp Image 2026-11-26 at 10.40.05 AM.jpeg",
        alt: "13.2kW rooftop solar array installation in Canning Vale",
      },
      {
        url: "/assets/projects/batch1/WhatsApp Image 2026-11-26 at 10.40.05 AM (1).jpeg",
        alt: "Clean conduit and inverter mounting in Canning Vale",
      },
      {
        url: "/assets/projects/batch1/WhatsApp Image 2026-11-26 at 10.40.05 AM (2).jpeg",
        alt: "Sungrow hybrid inverter and battery storage setup",
      },
      {
        url: "/assets/projects/batch1/WhatsApp Image 2026-11-26 at 10.40.06 AM.jpeg",
        alt: "Completed rooftop panel alignment",
      },
      {
        url: "/assets/projects/batch1/WhatsApp Image 2026-11-26 at 10.40.06 AM (1).jpeg",
        alt: "Switchboard upgrade and safety isolator",
      },
      {
        url: "/assets/projects/batch1/WhatsApp Image 2026-11-26 at 10.40.06 AM (2).jpeg",
        alt: "Final commissioning and testing",
      },
    ],
    review: {
      customerName: "David & Sarah Mitchell",
      rating: 5,
      reviewText:
        "Sky Electrical & Solar did an outstanding job on our 13.2kW system and battery. The crew arrived on time, left the site spotless, and our power bills have dropped to near zero.",
      customerPhoto: "/assets/customers/customer-1.webp",
      date: "November 2026",
    },
  },
  {
    id: "proj-2",
    slug: "joondalup-6-6kw-rooftop-solar",
    title: "6.6kW High-Efficiency Rooftop Solar",
    location: "Joondalup, WA",
    systemSize: "6.6kW Rooftop Solar",
    systemType: "Residential Grid-Connect",
    coverImage:
      "/assets/projects/batch2/WhatsApp Image 2026-11-26 at 10.37.26 AM.jpeg",
    summary:
      "Sleek all-black monocrystalline array engineered for maximum coastal wind resistance and daily yield.",
    gallery: [
      {
        url: "/assets/projects/batch2/WhatsApp Image 2026-11-26 at 10.37.26 AM.jpeg",
        alt: "6.6kW rooftop solar installation in Joondalup",
      },
      {
        url: "/assets/projects/batch2/WhatsApp Image 2026-11-26 at 10.37.26 AM (1).jpeg",
        alt: "Roof rail and flashing installation",
      },
      {
        url: "/assets/projects/batch2/WhatsApp Image 2026-11-26 at 10.37.26 AM (2).jpeg",
        alt: "Inverter wall mount and AC isolator",
      },
      {
        url: "/assets/projects/batch2/WhatsApp Image 2026-11-26 at 10.37.27 AM.jpeg",
        alt: "Completed solar array view",
      },
      {
        url: "/assets/projects/batch2/WhatsApp Image 2026-11-26 at 10.37.27 AM (1).jpeg",
        alt: "Switchboard labeling and compliance check",
      },
      {
        url: "/assets/projects/batch2/WhatsApp Image 2026-11-26 at 10.37.27 AM (2).jpeg",
        alt: "Solar monitoring app handover",
      },
    ],
    review: {
      customerName: "Mark Thompson",
      rating: 5,
      reviewText:
        "Super clean installation and great communication from quote to Western Power approval. Highly recommend the team.",
      customerPhoto: "/assets/customers/customer-2.webp",
      date: "November 2026",
    },
  },
  {
    id: "proj-3",
    slug: "fremantle-ev-charger-solar-upgrade",
    title: "10kW Solar + Smart EV Charger",
    location: "Fremantle, WA",
    systemSize: "10kW Solar + 7kW EV Charger",
    systemType: "Solar & EV Integration",
    coverImage:
      "/assets/projects/batch1/WhatsApp Image 2026-11-26 at 10.40.07 AM.jpeg",
    summary:
      "Surplus-solar EV charging setup allowing 100% free daytime vehicle charging from rooftop generation.",
    gallery: [
      {
        url: "/assets/projects/batch1/WhatsApp Image 2026-11-26 at 10.40.07 AM.jpeg",
        alt: "10kW solar and EV charger installation in Fremantle",
      },
      {
        url: "/assets/projects/batch1/WhatsApp Image 2026-11-26 at 10.40.07 AM (1).jpeg",
        alt: "Smart EV wall connector installation",
      },
      {
        url: "/assets/projects/batch1/WhatsApp Image 2026-11-26 at 10.40.07 AM (2).jpeg",
        alt: "Rooftop panel layout in Fremantle",
      },
      {
        url: "/assets/projects/batch1/WhatsApp Image 2026-11-26 at 10.40.08 AM.jpeg",
        alt: "Three-phase switchboard upgrade",
      },
      {
        url: "/assets/projects/batch1/WhatsApp Image 2026-11-26 at 10.40.09 AM.jpeg",
        alt: "Inverter and CT clamp wiring",
      },
      {
        url: "/assets/projects/batch1/WhatsApp Image 2026-11-26 at 10.40.09 AM (1).jpeg",
        alt: "Completed garage EV charging bay",
      },
    ],
    review: {
      customerName: "Priya Nair",
      rating: 5,
      reviewText:
        "Charging my EV directly from surplus solar has been a game changer. Neat cabling and very knowledgeable electricians.",
      customerPhoto: "/assets/customers/customer-3.webp",
      date: "October 2026",
    },
  },
  {
    id: "proj-4",
    slug: "welshpool-commercial-rooftop-array",
    title: "30kW Commercial Warehouse Array",
    location: "Welshpool, WA",
    systemSize: "30kW Three-Phase Solar",
    systemType: "Commercial Solar",
    coverImage:
      "/assets/projects/batch2/WhatsApp Image 2026-11-26 at 10.37.28 AM.jpeg",
    summary:
      "High-yield commercial rooftop system engineered to offset daytime warehouse HVAC and machinery loads.",
    gallery: [
      {
        url: "/assets/projects/batch2/WhatsApp Image 2026-11-26 at 10.37.28 AM.jpeg",
        alt: "30kW commercial solar array in Welshpool",
      },
      {
        url: "/assets/projects/batch2/WhatsApp Image 2026-11-26 at 10.37.28 AM (1).jpeg",
        alt: "Commercial inverter bank installation",
      },
      {
        url: "/assets/projects/batch2/WhatsApp Image 2026-11-26 at 10.37.29 AM.jpeg",
        alt: "Warehouse roof panel rows",
      },
      {
        url: "/assets/projects/batch2/WhatsApp Image 2026-11-26 at 10.37.29 AM (1).jpeg",
        alt: "Commercial main switchboard integration",
      },
      {
        url: "/assets/projects/batch2/WhatsApp Image 2026-11-26 at 10.37.30 AM.jpeg",
        alt: "DC conduit and roof walkway",
      },
      {
        url: "/assets/projects/batch2/WhatsApp Image 2026-11-26 at 10.37.31 AM.jpeg",
        alt: "Completed commercial solar project",
      },
    ],
  },
];
