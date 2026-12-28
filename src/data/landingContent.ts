export type ShowcaseItem = {
  title: string;
  category: string;
  image: string;
  video?: string;
  description: string;
};

export const professionalShowcase: ShowcaseItem[] = [
  {
    title: 'Electricians',
    category: 'Electrical services',
    image: 'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=900&q=85',
    video: 'https://videos.pexels.com/video-files/5691623/5691623-hd_1920_1080_30fps.mp4',
    description: 'Find reliable electrical installation and repair professionals.',
  },
  {
    title: 'Mechanics',
    category: 'Vehicle repairs',
    image: 'https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?w=900&q=85',
    description: 'Connect with mechanics for vehicle maintenance and repairs.',
  },
  {
    title: 'Welders',
    category: 'Metal fabrication',
    image: 'https://images.unsplash.com/photo-1504917595217-d4dc5ebe6122?w=900&q=85',
    description: 'Find skilled welders for fabrication and construction work.',
  },
  {
    title: 'Lawyers',
    category: 'Legal services',
    image: 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?w=900&q=85',
    description: 'Discover legal professionals for consultations and support.',
  },
  {
    title: 'Plumbers',
    category: 'Plumbing services',
    image: 'https://images.unsplash.com/photo-1607472586893-edb57bdc0e39?w=900&q=85',
    description: 'Get help with plumbing installation and repairs.',
  },
  {
    title: 'Carpenters',
    category: 'Woodwork',
    image: 'https://images.unsplash.com/photo-1621905252507-b35492cc74b4?w=900&q=85',
    description: 'Find carpenters for furniture, doors and custom woodwork.',
  },
  {
    title: 'Builders',
    category: 'Construction',
    image: 'https://images.unsplash.com/photo-1503387762-592deb58ef4e?w=900&q=85',
    description: 'Connect with construction and building professionals.',
  },
  {
    title: 'Fashion Designers',
    category: 'Fashion and tailoring',
    image: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=900&q=85',
    description: 'Discover tailors and fashion designers for custom outfits.',
  },
];

export const tradeShowcase = [
  {
    title: 'Electronics',
    image: 'https://images.unsplash.com/photo-1498049794561-7780e7231661?w=800&q=85',
    description: 'Phones, computers and accessories',
  },
  {
    title: 'Fashion',
    image: 'https://images.unsplash.com/photo-1445205170230-053b83016050?w=800&q=85',
    description: 'Clothing, shoes and accessories',
  },
  {
    title: 'Home and Furniture',
    image: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=800&q=85',
    description: 'Furniture and household essentials',
  },
  {
    title: 'Beauty',
    image: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=800&q=85',
    description: 'Beauty and personal care',
  },
  {
    title: 'Food and Groceries',
    image: 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=800&q=85',
    description: 'Food, groceries and provisions',
  },
  {
    title: 'Tools and Equipment',
    image: 'https://images.unsplash.com/photo-1581147036324-c1c89c2c8b5c?w=800&q=85',
    description: 'Tools for businesses and professionals',
  },
];
