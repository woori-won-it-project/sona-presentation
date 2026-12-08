/* Transparent lettering sits directly on the wall beside the first artwork. */
function buildGalleryServiceIntro(){
 const canvas=document.createElement('canvas');canvas.width=1200;canvas.height=900;
 const ctx=canvas.getContext('2d');ctx.textAlign='left';
 ctx.fillStyle='#29465d';ctx.font='600 128px P';ctx.fillText('SONA',50,170);
 ctx.font='600 42px P';ctx.fillText('AI 페르소나 기반 보험 분쟁 예방 서비스',50,275,1100);
 ctx.fillStyle='#454c4d';ctx.font='400 38px P';
 ctx.fillText('보험 상품설명서를 81명의 가상 소비자가 읽고,',50,390,1100);
 ctx.fillText('이해하기 어렵거나 오해할 수 있는 문구를 찾습니다.',50,455,1100);
 ctx.fillText('검증 결과와 수정 제안으로',50,550,1100);
 ctx.fillText('더 명확한 보험 설명서를 만듭니다.',50,615,1100);
 ctx.fillStyle='#69716e';ctx.font='500 30px P';ctx.fillText('한 문서, 81개의 시선',50,770);
 return canvas;
}
