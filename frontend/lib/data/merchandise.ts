export interface MerchItem {
  id: string;
  tag: string;
  price: string;
  title: string;
  image: string;
}

export const MERCH_ITEMS: MerchItem[] = [
  {
    id: "yuvaan-hoodie",
    tag: "COMING SOON",
    price: "TBD",
    title: "YUVAAN MERCH",
    image: "/merchandise/coming-soon.jpg",
  },
  {
    id: "festival-cap",
    tag: "COMING SOON",
    price: "TBD",
    title: "YUVAAN MERCH",
    image: "/merchandise/coming-soon.jpg",
  },
  {
    id: "graphic-tee",
    tag: "COMING SOON",
    price: "TBD",
    title: "YUVAAN MERCH",
    image: "/merchandise/coming-soon.jpg",
  },
];

export type MerchEntry = { id: string; title: string; tag: string; price: string; image: string; details?: string };
export const MERCH_LIST: MerchEntry[] = MERCH_ITEMS;
