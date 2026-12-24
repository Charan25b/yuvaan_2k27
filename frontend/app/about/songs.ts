export type Song={id:number;title:string;artist:string;preview:string};
const host="https://audio-ssl.itunes.apple.com/itunes-assets/";
const song=(id:number,title:string,artist:string,path:string):Song=>({id,title,artist,preview:`${host}${path}.plus.aac.p.m4a`});

export const studioSong=song(1387534811,"Harvey","Her's","AudioPreview221/v4/d6/11/18/d6111876-451a-8b16-07a4-2c9e9718e17e/mzaf_5162471875229834970");

export const albumSongs:Record<string,Song>={
  "pink-floyd":song(1065973706,"Time","Pink Floyd","AudioPreview221/v4/a2/73/36/a27336b7-07c8-207a-74fd-9926910f9903/mzaf_10065953245083721782"),
  "arctic-monkeys":song(663097965,"Do I Wanna Know?","Arctic Monkeys","AudioPreview211/v4/71/cb/ba/71cbbaa1-016b-0e73-dfc2-9f4ede9ddfc0/mzaf_16266777024198047150"),
  "tame-impala":song(1440838060,"Let It Happen","Tame Impala","AudioPreview221/v4/77/68/1f/77681ffc-56e6-813c-e1bc-d94a9b5893c1/mzaf_570579359857462588"),
  "linkin-park":song(528437613,"In the End","Linkin Park","AudioPreview211/v4/0c/ad/c0/0cadc05e-846a-b090-c7e9-6017df2e0ab5/mzaf_1775739195432502696"),
  nirvana:song(1440859107,"Heart-Shaped Box","Nirvana","AudioPreview211/v4/2c/ca/31/2cca3150-0c98-20d7-32be-59f68c877ae6/mzaf_11272169685381281291"),
  kanye:song(1442846735,"Homecoming","Kanye West","AudioPreview211/v4/b2/29/d2/b229d2e4-b151-a843-3582-edeb5172a197/mzaf_11876620842438510483"),
  "daft-punk":song(697195633,"Digital Love","Daft Punk","AudioPreview221/v4/df/43/5b/df435bbf-129a-ec94-cebb-8c83e3a261e2/mzaf_13417326183095861767"),
  "chase-atlantic":song(1290755960,"Cassie","Chase Atlantic","AudioPreview221/v4/f8/1c/ee/f81cee83-2633-7cf2-b56b-d242643e1185/mzaf_14799884160737737318"),
  weeknd:song(1558942148,"High for This","The Weeknd","AudioPreview221/v4/ba/15/40/ba1540a8-85c8-8be4-fb36-bf41724e7415/mzaf_9906795115333967924"),
  "olivia-rodrigo":song(1694768031,"vampire","Olivia Rodrigo","AudioPreview211/v4/70/2f/a6/702fa6b5-946c-7a8e-2dba-03de25c732d3/mzaf_12764345117177639836"),
  "tv-girl":song(1623924746,"Cigarettes out the Window","TV Girl","AudioPreview211/v4/1a/19/55/1a195597-7109-9370-877b-9389c6fc53a6/mzaf_15014305413558557994"),
};
export const stationSongs:Song[]=[
  song(1443458534,"Pal Pal Dil Ke Paas","Kishore Kumar","AudioPreview211/v4/9a/6b/20/9a6b2063-8492-9a67-7d85-3c8fedcf425f/mzaf_10296051997391143250"),
  song(1130322222,"Dil Se Re","A. R. Rahman","AudioPreview221/v4/ea/65/7f/ea657f6b-03f3-1d67-5706-dff03e6444cd/mzaf_11102831130293522139"),
  song(1534546293,"cold/mess","Prateek Kuhad","AudioPreview221/v4/b8/2d/80/b82d801a-1d64-d71f-ee8c-051757cdf53b/mzaf_16275896633706250850"),
  song(1804709383,"Namastute","Seedhe Maut","AudioPreview211/v4/7b/d5/e9/7bd5e9b5-fad5-bd9d-5fb0-85a1d7bc2dd1/mzaf_12155719856930481920"),
  song(1783197874,"Mayabini","Zubeen Garg","AudioPreview221/v4/e8/75/f8/e875f8c7-d13b-2709-7209-bce93645d110/mzaf_16748785424454817033"),
];
export const songPage=(item:Song)=>`https://music.apple.com/in/song/${item.id}`;
