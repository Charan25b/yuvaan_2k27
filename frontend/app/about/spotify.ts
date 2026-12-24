export type Listening={uri:string;title:string;artist:string};
const album=(id:string,title:string,artist:string):Listening=>({uri:`album/${id}`,title,artist});
const artist=(id:string,name:string):Listening=>({uri:`artist/${id}`,title:name,artist:"Popular tracks"});

export const albumListening:Record<string,Listening>={
  "pink-floyd":album("4LH4d3cOWNNsVw41Gqt2kv","The Dark Side of the Moon","Pink Floyd"),
  "arctic-monkeys":album("78bpIziExqiI9qztvNFlQu","AM","Arctic Monkeys"),
  "tame-impala":album("79dL7FLiJFOO0EoehUHQBv","Currents","Tame Impala"),
  "linkin-park":album("6hPkbAV3ZXpGZBGUvL6jVM","Hybrid Theory","Linkin Park"),
  nirvana:album("7wOOA7l306K8HfBKfPoafr","In Utero","Nirvana"),
  kanye:album("4SZko61aMnmgvNhfhgTuD3","Graduation","Kanye West"),
  "daft-punk":album("2noRn2Aes5aoNVsU6iWThc","Discovery","Daft Punk"),
  "chase-atlantic":album("7C8uqokvE67UOlu1TiEYMd","Chase Atlantic","Chase Atlantic"),
  weeknd:album("7zCODUHkfuRxsUjtuzNqbd","House of Balloons","The Weeknd"),
  "olivia-rodrigo":album("1xJHno7SmdVtZAtXbdbDZp","GUTS","Olivia Rodrigo"),
  "tv-girl":album("4oL7pMxnb04uuRI7ReXmuh","Who Really Cares","TV Girl"),
};
export const stationListening:Listening[]=[
  artist("0GF4shudTAFv8ak9eWdd4Y","Kishore Kumar"),
  artist("1mYsTxnqsietFxj1OgoGbG","A. R. Rahman"),
  artist("0tC995Rfn9k2l7nqgCZsV7","Prateek Kuhad"),
  artist("2oBG74gAocPMFv6Ij9ykdo","Seedhe Maut"),
  artist("3mpgtUc7wYBNjr04gEiQ4u","Zubeen Garg"),
];
