// Player observes a readable cue; no precision/timer challenge and no lost progress.
const choices = Object.freeze({
 high:{label:'ふわっと浮かす',phrase:'羽が空中で小さく揺れた。'},
 low:{label:'床をすべらせる',phrase:'羽がラグの端をすべった。'},
 still:{label:'動かさず待つ',phrase:'羽を止めると、少しだけ距離が縮まった。'}
});
const stages = [
 {move:'low', line:'耳を立て、ラグの端へ視線を落とした。'},
 {move:'high', line:'前足を立てて、少し高いところを目で追っている。'},
 {move:'still', line:'姿勢を低くした。動くものを追うより、じっと距離を測っている。'}
];
export function restingCat(s){return ['sleep','hide'].includes(s.action)||s.sleep>78||s.stress>58||s.play<12}
export function proposePlay(s,turn=0){
 if(restingCat(s)) return {move:'still',line:'今は静かにしていたいみたい。今日は羽を止めて、そばに座ってみよう。',rest:true};
 return {...stages[(Math.max(0,Math.trunc(turn))||0)%stages.length],rest:false};
}
export function resolvePlay(cue,choice){
 if(!Object.hasOwn(choices,choice))return null;
 if(cue.rest)return {id:'rest',message:'羽を置いて、猫のそばでひと休みした。',matched:choice==='still',choice};
 if(choice!==cue.move)return {id:null,message:'羽を見送った。視線や姿勢を見ながら、別の動きにしてみよう。',matched:false,choice};
 return {id:'play',message:choices[choice].phrase,matched:true,choice};
}
