export const sources = {
  campus: "https://www.iiitg.ac.in/campus-life.html",
  early: "https://www.iiitg.ac.in/uploads/uploads/AR1516.pdf#page=18",
  yearbook: "https://www.iiitg.ac.in/uploads/uploads/ar_16_17.pdf#page=32",
  y2018: "https://www.iiitg.ac.in/uploads/uploads/ar_17_18_English.pdf#page=21",
  y2019: "https://www.iiitg.ac.in/uploads/uploads/ar_18_19_English.pdf#page=28",
  sunrise: "https://www.iiitg.ac.in/uploads/2024/01/10/552344cbf971fdb07afc1dca74682200.pdf#page=55",
  arts: "https://www.iiitg.ac.in/uploads/2024/01/10/552344cbf971fdb07afc1dca74682200.pdf#page=49",
  campusMusic: "https://www.iiitg.ac.in/uploads/2024/01/10/552344cbf971fdb07afc1dca74682200.pdf#page=48",
  photos: "https://www.iiitg.ac.in/uploads/2024/01/10/552344cbf971fdb07afc1dca74682200.pdf#page=69",
  recap24: "https://in.linkedin.com/in/yuvaan-iiitg-53158817b",
  mun24: "https://iiitgmun.github.io/MUN-Website-2024/",
  mun25: "https://iiitgmun.github.io/MUN-Website-2025/",
  assam: "https://www.ezcc-india.org/public/states/assam",
};
export function Evidence({href,children="Institute archive"}:{href:string;children?:React.ReactNode}) {
  return <a className="archive-source" href={href} target="_blank" rel="noreferrer">{children} ↗</a>;
}
