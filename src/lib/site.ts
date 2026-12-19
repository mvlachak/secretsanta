export const site = {
  name: "Secret Santa",
  description:
    "A free Secret Santa for families, friends and teams. Share a link, write wish lists, and draw names without anyone seeing more than their own match.",
};

// Every page a stranger may open. The sitemap, llms.txt and footer use this list.
export const publicPages = [
  { path: "/", title: "Home", summary: site.description },
  { path: "/privacy", title: "Privacy", summary: "What the app stores, who can see it, and how to delete it." },
  { path: "/terms", title: "Terms", summary: "What you can expect from the app, and what it expects from you." },
];
