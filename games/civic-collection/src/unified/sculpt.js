import {BoxGeometry,Mesh,MeshStandardMaterial} from 'three';

export function refineFigure(root){
  root.traverse(head=>{
    if(head.userData.motion_type!=='head')return;
    const hair=head.children.find(part=>/^Sculpted.swept.hair/i.test(part.name));
    const face=head.children.find(part=>/^Sculpted.head/i.test(part.name));
    if(!face)return;
    head.position.y-=.285;
    head.rotation.z*=.45;
    head.rotation.x*=.45;
    if(hair){
      hair.geometry=hair.geometry.clone();
      const vertices=hair.geometry.attributes.position;
      for(let i=0;i<vertices.count;i++){
        const front=Math.max(0,vertices.getZ(i));
        const lift=Math.max(0,1.88-vertices.getY(i))*front*.85;
        vertices.setY(i,vertices.getY(i)+lift);
        vertices.setZ(i,front>0?vertices.getZ(i)-lift*.44:vertices.getZ(i));
      }
      hair.geometry.computeVertexNormals();
    }
    for(const part of head.children){
      if(/^Painted.brow/.test(part.name)){
        part.position.z+=.075;
        part.material=part.material.clone();
        part.material.color.set('#503425');
      }
      if(/^(Painted.iris|Soft.dark.pupil|Hand.painted.catchlight)/.test(part.name)){
        part.scale.multiplyScalar(1.24);
        part.position.z+=.012;
      }
      if(/^Layered.powdered.ringlet/.test(part.name)){
        part.position.x*=1.12;
        part.position.z+=.32;
      }
    }
  });
  root.updateMatrixWorld(true);
}

export function installMounts(scene,entries,shade){
  const block=new BoxGeometry();
  for(const bay of [1,2]){
    const materials=['#492819','#d6a257','#214940'].map((color,index)=>
      shade(new MeshStandardMaterial({color,roughness:.39,metalness:index===1?.58:.04}),bay));
    const center=bay===1?-5.28:-2.16;
    const tiers=[[.548,.67,.52],[.898,.315,.48],[1.265,-.095,.61]];
    for(const [top,z,depth] of tiers){
      const deck=new Mesh(block,materials[0]);
      deck.position.set(center,top-.043,z);
      deck.scale.set(2.92,.086,depth);
      scene.add(deck);
      const edging=new Mesh(block,materials[1]);
      edging.position.set(center,top-.018,z+depth/2);
      edging.scale.set(2.92,.012,.009);
      scene.add(edging);
    }
    for(const entry of entries.filter(item=>item.bay===bay)){
      const [x,y,z]=entry.position;
      const width=entry.museumTier==='Showpiece' ? .68 : entry.museumTier==='Miniature'?.235:.265;
      const depth=width*.79;
      const shelf=y<.85?0:y<1.25?1:2;
      const height=y>1.8?.12:y-tiers[shelf][0];
      function ledge(material,top,h,w,d){
        const part=new Mesh(block,material);
        part.position.set(x,top-h/2,z);
        part.scale.set(w,h,d);
        scene.add(part);
      }
      ledge(materials[0],y-.016,height,width,depth);
      ledge(materials[1],y-.007,.012,width+.012,depth+.012);
      ledge(materials[2],y,.008,width,depth);
    }
  }
}
