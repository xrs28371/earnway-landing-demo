                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                
 (()=>{
const T=THREE,id=0,pi=Math.PI,mat=(color,roughness)=>new T.MeshStandardMaterial({color,roughness,side:T.DoubleSide})
function rounded(w,h,a){
 let p=new T.Shape(),x=w/2-a,y=h/2-a
 ;[[x,y],[-x,y],[-x,-y],[x,-y]].forEach(([u,v],i)=>p.absarc(u,v,a,i*pi/2,(i+1)*pi/2))
 return p
}
function slab(w,h,d,a,b){
 let g=new T.ExtrudeGeometry(rounded(w-2*b,h-2*b,a-b),{depth:d-2*b,bevelThickness:b,bevelSize:b,bevelSegments:5,curveSegments:3})
 return g.translate(0,0,b-d/2)
}
function contours(ch,x,y,size){
 let path=new T.ShapePath()
 for(let l of glyph[ch])l.forEach(([a,b],i)=>path[i?'lineTo':'moveTo'](x+(a-500)*size/1000,y+(b-380)*size/1000))
 return path.toShapes(true)
}
const ivory=mat(0xf9edd5,.24),back=mat([0x057762,0xb56b23,0x235ea3,0x932119,0x078085,0x4b7d33][id],.24),red=0xb2150e,blue=0x102c54,green=0x006338
const body=slab(3.6,4.85,1.95,.41,.18),base=slab(3.59,4.84,.65,.41,.13)
Object.assign(glyph,{"\u6625":[[[451.0,840.0],[449.18,823.8],[447.21,807.6],[444.95,791.4],[442.26,775.2],[439.0,759.0],[107.0,759.0],[107.0,694.0],[424.0,694.0],[420.17,679.5],[415.9,664.85],[411.26,650.15],[406.27,635.5],[401.0,621.0],[141.0,621.0],[141.0,559.0],[375.0,559.0],[367.07,542.92],[358.86,527.08],[350.3,511.48],[341.37,496.12],[332.0,481.0],[54.0,481.0],[54.0,415.0],[285.0,415.0],[245.38,369.34],[200.81,326.23],[151.15,286.05],[96.26,249.18],[36.0,216.0],[47.46,206.7],[59.49,195.09],[70.99,182.23],[80.86,169.18],[88.0,157.0],[121.38,175.49],[153.17,194.98],[183.47,215.54],[212.38,237.19],[240.0,260.0],[240.0,-79.0],[317.0,-79.0],[317.0,-39.0],[686.0,-39.0],[686.0,-75.0],[766.0,-75.0],[766.0,260.0],[794.15,236.75],[823.22,215.14],[852.9,195.34],[882.93,177.57],[913.0,162.0],[921.39,174.4],[931.66,188.0],[943.02,201.6],[954.73,214.0],[966.0,224.0],[909.17,250.68],[853.82,284.32],[801.7,323.72],[754.51,367.68],[714.0,415.0],[948.0,415.0],[948.0,481.0],[419.0,481.0],[427.66,496.6],[435.75,512.2],[443.41,527.8],[450.78,543.4],[458.0,559.0],[862.0,559.0],[862.0,621.0],[482.0,621.0],[486.69,635.5],[491.18,650.15],[495.54,664.85],[499.79,679.5],[504.0,694.0],[892.0,694.0],[892.0,759.0],[519.0,759.0],[521.39,773.9],[523.74,788.65],[525.98,803.35],[528.09,818.1],[530.0,833.0]],[[379.0,415.0],[631.0,415.0],[641.45,398.92],[652.42,383.08],[663.98,367.48],[676.15,352.12],[689.0,337.0],[318.0,337.0],[330.97,352.12],[343.5,367.48],[355.66,383.08],[367.47,398.92],[379.0,415.0]],[[317.0,123.0],[686.0,123.0],[686.0,25.0],[317.0,25.0]],[[317.0,182.0],[317.0,274.0],[686.0,274.0],[686.0,182.0]]],"\u590f":[[[246.0,519.0],[753.0,519.0],[753.0,460.0],[246.0,460.0]],[[246.0,411.0],[753.0,411.0],[753.0,351.0],[246.0,351.0]],[[246.0,626.0],[753.0,626.0],[753.0,568.0],[246.0,568.0]],[[173.0,674.0],[173.0,303.0],[350.0,303.0],[308.4,265.24],[256.96,228.2],[195.92,192.84],[125.52,160.12],[46.0,131.0],[55.97,122.99],[66.22,112.78],[76.1,101.26],[84.91,89.37],[92.0,78.0],[135.1,94.67],[175.71,112.26],[213.97,130.7],[250.02,149.97],[284.0,170.0],[308.46,143.73],[334.99,118.94],[363.49,95.7],[393.86,74.03],[426.0,54.0],[352.04,32.5],[274.96,14.69],[195.96,0.43],[116.24,-10.42],[37.0,-18.0],[43.76,-28.86],[50.52,-41.55],[56.8,-55.01],[62.12,-68.18],[66.0,-80.0],[155.9,-69.26],[245.89,-54.77],[334.63,-36.15],[420.78,-13.02],[503.0,15.0],[577.33,-13.61],[657.22,-37.22],[742.26,-56.14],[831.99,-70.63],[926.0,-81.0],[932.87,-67.88],[941.14,-53.32],[950.26,-38.52],[959.73,-24.68],[969.0,-13.0],[885.91,-6.04],[806.14,4.04],[730.1,17.24],[658.25,33.56],[591.0,53.0],[640.95,80.76],[687.26,111.4],[729.38,145.16],[766.81,182.28],[799.0,223.0],[752.0,254.0],[738.0,250.0],[389.0,250.0],[400.16,260.31],[410.84,270.82],[421.04,281.46],[430.76,292.21],[440.0,303.0],[828.0,303.0],[828.0,674.0],[512.0,674.0],[534.0,732.0],[924.0,732.0],[924.0,795.0],[76.0,795.0],[76.0,732.0],[451.0,732.0],[437.0,674.0]],[[510.0,85.0],[471.75,103.74],[436.34,124.01],[403.94,145.91],[374.77,169.54],[349.0,195.0],[684.0,195.0],[655.25,169.54],[623.18,145.91],[588.1,124.01],[550.27,103.74],[510.0,85.0]]],"\u79cb":[[[866.0,620.0],[849.9,568.16],[830.11,512.24],[807.97,455.84],[784.82,402.56],[762.0,356.0],[825.0,336.0],[847.81,380.92],[871.38,432.32],[895.06,487.56],[918.15,544.0],[940.0,599.0]],[[504.0,618.0],[496.67,561.5],[485.46,504.43],[470.3,449.81],[451.17,400.66],[428.0,360.0],[492.0,333.0],[517.0,378.4],[536.96,431.24],[552.12,488.88],[562.72,548.68],[569.0,608.0]],[[652.0,839.0],[649.94,615.78],[635.73,412.57],[595.55,234.27],[515.58,85.78],[382.0,-28.0],[392.78,-36.1],[404.13,-46.51],[415.19,-58.17],[425.1,-70.02],[433.0,-81.0],[509.58,-25.67],[571.19,39.06],[619.41,112.54],[655.82,194.07],[682.0,283.0],[712.43,189.49],[750.5,106.1],[797.34,33.38],[854.13,-28.17],[922.0,-78.0],[929.68,-65.82],[939.04,-52.77],[949.36,-39.91],[959.92,-28.3],[970.0,-19.0],[887.57,40.26],[822.46,120.49],[772.58,219.39],[735.79,334.66],[710.0,464.0],[715.38,534.39],[718.69,607.38],[720.51,682.66],[721.42,759.97],[722.0,839.0]],[[377.0,831.0],[325.16,812.11],[263.24,794.14],[194.84,777.5],[123.56,762.65],[53.0,750.0],[58.07,739.36],[63.34,727.28],[68.26,714.72],[72.33,702.64],[75.0,692.0],[103.54,696.33],[132.65,700.94],[162.19,705.9],[192.02,711.23],[222.0,717.0],[222.0,553.0],[49.0,553.0],[49.0,483.0],[209.0,483.0],[180.76,412.09],[146.52,340.98],[108.2,273.34],[67.72,212.79],[27.0,163.0],[35.38,150.72],[44.39,136.28],[53.21,120.88],[61.02,105.72],[67.0,92.0],[100.02,134.78],[132.65,185.15],[164.27,241.33],[194.26,301.54],[222.0,364.0],[222.0,-80.0],[296.0,-80.0],[296.0,379.0],[313.91,350.39],[332.02,321.02],[349.06,292.74],[363.81,267.45],[375.0,247.0],[419.0,308.0],[401.7,330.64],[375.13,364.8],[344.91,403.04],[316.66,437.92],[296.0,462.0],[296.0,483.0],[445.0,483.0],[445.0,553.0],[296.0,553.0],[296.0,733.0],[324.9,740.33],[352.75,747.94],[379.45,755.9],[404.9,764.23],[429.0,773.0]]],"\u51ac":[[[346.0,243.0],[415.51,221.22],[489.54,196.71],[562.5,171.29],[628.85,146.78],[683.0,125.0],[717.0,193.0],[661.69,213.35],[594.42,236.06],[521.02,259.38],[447.27,281.61],[379.0,301.0]],[[221.0,68.0],[324.22,40.93],[433.05,9.34],[539.67,-24.3],[636.26,-57.57],[715.0,-88.0],[750.0,-18.0],[669.25,11.39],[571.5,42.9],[464.74,74.3],[356.91,103.41],[256.0,128.0]],[[689.0,674.0],[658.0,635.36],[622.92,598.64],[584.24,563.84],[542.44,530.96],[498.0,500.0],[460.93,526.52],[426.54,554.48],[394.9,583.88],[366.03,614.72],[340.0,647.0],[363.0,674.0]],[[386.0,842.0],[347.56,777.19],[297.36,709.46],[235.88,641.62],[163.6,576.53],[81.0,517.0],[91.78,508.2],[103.13,497.0],[114.19,484.6],[124.1,472.2],[132.0,461.0],[167.86,486.67],[202.19,513.26],[234.89,540.7],[265.86,568.97],[295.0,598.0],[319.34,568.5],[345.45,540.05],[373.19,512.75],[402.42,486.7],[433.0,462.0],[359.54,424.11],[282.81,390.98],[204.11,362.78],[124.74,339.73],[46.0,322.0],[55.14,310.59],[64.13,296.5],[72.35,281.1],[79.18,265.81],[84.0,252.0],[168.63,273.85],[253.7,301.02],[337.94,333.58],[420.13,371.55],[499.0,415.0],[572.58,372.66],[651.29,335.69],[734.51,304.19],[821.62,278.26],[912.0,258.0],[919.2,272.21],[928.32,287.66],[938.64,303.22],[949.44,317.71],[960.0,330.0],[874.19,345.91],[791.22,367.06],[711.74,393.14],[636.45,423.89],[566.0,459.0],[623.0,502.32],[675.92,549.48],[724.04,600.48],[766.64,655.32],[803.0,714.0],[753.0,743.0],[740.0,740.0],[413.0,740.0],[424.76,757.39],[436.04,774.74],[446.84,791.98],[457.16,809.09],[467.0,826.0]]],"\u6885":[[[579.0,455.0],[606.26,437.15],[635.11,417.1],[663.53,396.46],[689.5,376.89],[711.0,360.0],[753.0,402.0],[731.49,417.98],[705.46,436.27],[676.9,455.57],[647.75,474.58],[620.0,492.0]],[[564.0,239.0],[590.67,220.05],[618.98,198.98],[646.94,177.3],[672.61,156.47],[694.0,138.0],[736.0,180.0],[715.08,196.8],[689.6,216.24],[661.48,236.88],[632.64,257.28],[605.0,276.0]],[[494.0,841.0],[473.93,776.22],[448.86,713.75],[419.34,655.17],[385.87,602.06],[349.0,556.0],[360.2,548.74],[372.6,539.65],[385.0,529.79],[396.2,520.22],[405.0,512.0],[425.74,537.89],[445.85,566.22],[465.19,596.82],[483.62,629.47],[501.0,664.0],[939.0,664.0],[939.0,731.0],[530.0,731.0],[537.07,749.71],[543.86,768.62],[550.3,787.66],[556.37,806.81],[562.0,826.0]],[[828.0,505.0],[822.0,351.0],[507.0,351.0],[524.0,505.0]],[[462.0,568.0],[458.17,527.38],[453.9,484.99],[449.26,441.21],[444.27,396.42],[439.0,351.0],[357.0,351.0],[357.0,285.0],[431.0,285.0],[424.3,234.61],[417.45,185.94],[410.55,139.78],[403.7,96.87],[397.0,58.0],[800.0,58.0],[796.5,41.91],[793.09,28.42],[789.63,17.46],[785.98,9.01],[782.0,3.0],[776.55,-3.55],[770.82,-7.9],[764.5,-10.46],[757.33,-11.69],[749.0,-12.0],[736.31,-11.97],[719.26,-11.74],[698.74,-11.14],[675.69,-9.95],[651.0,-8.0],[657.1,-19.75],[662.15,-32.9],[666.05,-46.66],[668.7,-60.29],[670.0,-73.0],[694.95,-73.57],[718.9,-73.94],[741.06,-73.94],[760.69,-73.35],[777.0,-72.0],[793.26,-69.99],[807.45,-66.02],[819.91,-59.54],[830.98,-50.05],[841.0,-37.0],[847.85,-26.26],[854.02,-11.77],[859.58,6.85],[864.55,29.98],[869.0,58.0],[947.0,58.0],[947.0,121.0],[876.0,121.0],[878.78,148.14],[881.17,178.01],[883.27,210.71],[885.18,246.34],[887.0,285.0],[960.0,285.0],[960.0,351.0],[890.0,351.0],[897.0,532.0],[897.0,539.58],[897.0,548.99],[897.0,558.21],[897.0,565.22],[897.0,568.0]],[[819.0,285.0],[817.09,245.38],[814.98,209.27],[812.74,176.57],[810.39,147.18],[808.0,121.0],[477.0,121.0],[499.0,285.0]],[[169.0,840.0],[169.0,628.0],[52.0,628.0],[52.0,558.0],[165.0,558.0],[147.24,473.22],[123.72,387.57],[95.88,305.71],[65.16,232.3],[33.0,172.0],[40.7,161.12],[48.97,148.32],[57.19,134.56],[64.74,120.8],[71.0,108.0],[92.81,146.92],[113.7,192.08],[133.5,242.28],[151.99,296.32],[169.0,353.0],[169.0,-79.0],[238.0,-79.0],[238.0,419.0],[253.81,387.99],[269.42,356.22],[283.94,325.54],[296.43,297.85],[306.0,275.0],[348.0,336.0],[333.3,363.5],[309.57,404.29],[282.19,449.83],[256.54,491.58],[238.0,521.0],[238.0,558.0],[334.0,558.0],[334.0,628.0],[238.0,628.0],[238.0,840.0]]],"\u5170":[[[212.0,806.0],[239.33,770.87],[266.22,733.06],[291.06,694.9],[312.19,658.77],[328.0,627.0],[395.0,663.0],[378.38,694.34],[356.15,729.43],[330.13,766.25],[302.14,802.78],[274.0,837.0]],[[149.0,339.0],[149.0,264.0],[836.0,264.0],[836.0,339.0]],[[55.0,45.0],[55.0,-29.0],[941.0,-29.0],[941.0,45.0]],[[95.0,614.0],[95.0,540.0],[906.0,540.0],[906.0,614.0],[664.0,614.0],[689.9,650.84],[716.61,690.8],[743.27,732.44],[769.02,774.32],[793.0,815.0],[716.0,840.0],[694.68,795.95],[669.04,748.5],[640.76,700.46],[611.52,654.69],[583.0,614.0]]],"\u83ca":[[[202.0,422.0],[222.13,393.96],[241.1,363.76],[258.02,333.08],[271.95,303.6],[282.0,277.0],[346.0,299.0],[335.45,325.0],[321.1,353.88],[303.74,383.96],[284.11,413.56],[263.0,441.0]],[[638.0,445.0],[625.47,417.05],[610.26,386.26],[593.5,354.86],[576.37,325.03],[560.0,299.0],[617.0,280.0],[634.42,304.67],[652.71,332.42],[671.29,362.22],[689.58,393.09],[707.0,424.0]],[[131.0,276.0],[131.0,209.0],[371.0,209.0],[325.3,161.62],[273.69,116.55],[218.43,75.37],[161.78,39.66],[106.0,11.0],[115.8,1.42],[126.56,-9.93],[137.32,-22.19],[147.12,-34.5],[155.0,-46.0],[207.63,-15.25],[261.18,22.18],[313.9,65.02],[364.09,112.05],[410.0,162.0],[410.0,-77.0],[483.0,-77.0],[483.0,165.0],[520.3,135.01],[560.09,102.18],[598.63,69.46],[632.18,39.75],[657.0,16.0],[705.0,74.0],[680.74,92.26],[644.09,119.07],[600.67,150.25],[556.1,181.62],[516.0,209.0],[760.0,209.0],[760.0,276.0],[483.0,276.0],[483.0,455.0],[410.0,455.0],[410.0,276.0]],[[64.0,759.0],[64.0,692.0],[290.0,692.0],[290.0,631.0],[241.0,639.0],[216.14,587.07],[183.45,532.46],[142.79,477.5],[94.02,424.57],[37.0,376.0],[48.48,368.6],[60.68,359.04],[72.64,348.28],[83.4,337.28],[92.0,327.0],[127.07,356.6],[159.22,387.64],[188.62,419.88],[215.49,453.08],[240.0,487.0],[821.0,487.0],[814.48,311.2],[806.76,180.76],[797.6,89.92],[786.76,32.92],[774.0,4.0],[768.06,-2.55],[761.97,-6.9],[755.35,-9.46],[747.82,-10.69],[739.0,-11.0],[724.99,-10.97],[706.38,-10.74],[684.06,-10.14],[658.97,-8.95],[632.0,-7.0],[638.11,-19.66],[643.22,-34.09],[647.26,-49.19],[650.21,-63.86],[652.0,-77.0],[679.94,-78.54],[706.83,-79.45],[731.85,-79.59],[754.18,-78.82],[773.0,-77.0],[789.76,-74.5],[804.36,-70.23],[817.28,-63.61],[829.0,-54.06],[840.0,-41.0],[857.07,-4.28],[870.5,61.96],[881.18,165.64],[890.05,314.68],[898.0,517.0],[898.1,525.18],[898.35,535.13],[898.65,544.79],[898.9,552.1],[899.0,555.0],[282.0,555.0],[288.48,566.5],[294.72,578.15],[300.72,589.85],[306.48,601.5],[312.0,613.0],[363.0,613.0],[363.0,692.0],[642.0,692.0],[642.0,609.0],[715.0,609.0],[715.0,692.0],[938.0,692.0],[938.0,759.0],[715.0,759.0],[715.0,840.0],[642.0,840.0],[642.0,759.0],[363.0,759.0],[363.0,840.0],[290.0,840.0],[290.0,759.0]]],"\u7af9":[[[208.0,841.0],[182.74,744.38],[151.57,650.79],[114.83,563.01],[72.86,483.82],[26.0,416.0],[38.92,408.14],[53.76,398.51],[68.84,388.21],[82.48,378.34],[93.0,370.0],[115.93,403.31],[137.94,439.46],[159.1,478.14],[179.43,519.09],[199.0,562.0],[247.0,562.0],[247.0,-80.0],[322.0,-80.0],[322.0,562.0],[500.0,562.0],[500.0,637.0],[229.0,637.0],[241.84,673.45],[253.96,710.66],[265.36,748.46],[276.04,786.63],[286.0,825.0]],[[594.0,841.0],[569.83,744.1],[539.62,650.71],[503.78,563.37],[462.77,484.62],[417.0,417.0],[428.83,409.63],[442.78,400.3],[457.1,390.14],[470.09,380.33],[480.0,372.0],[502.43,404.72],[524.1,440.32],[544.94,478.56],[564.93,519.2],[584.0,562.0],[732.0,562.0],[732.0,20.0],[731.45,12.15],[729.5,6.42],[725.74,2.5],[719.71,0.13],[711.0,-1.0],[695.68,-1.46],[672.44,-1.59],[642.96,-1.29],[608.92,-0.46],[572.0,1.0],[579.03,-14.33],[585.54,-30.9],[591.22,-47.82],[595.81,-64.15],[599.0,-79.0],[643.14,-78.7],[681.91,-77.53],[715.21,-75.11],[742.94,-71.06],[765.0,-65.0],[782.63,-55.88],[795.18,-43.64],[803.3,-27.56],[807.69,-6.92],[809.0,19.0],[809.0,562.0],[961.0,562.0],[961.0,637.0],[613.0,637.0],[625.74,673.46],[637.61,710.73],[648.71,748.67],[659.14,787.14],[669.0,826.0]]]})
function carve(t){
 let surface=rounded(3.24,4.49,.23),parts=[],islands=[]
 function cut(p,color){
 surface.holes.push(p)
 for(let hole of p.holes){let island=new T.Shape();island.curves=hole.curves;islands.push(island)}
 let g=new T.ExtrudeGeometry(p,{depth:.085,bevelEnabled:false,curveSegments:6})
 // Remove the cap at the mouth of each recess
 let pos=g.attributes.position,arr=[]
 for(let i=0;i<pos.count;i+=3){
 if([0,1,2].every(k=>pos.getZ(i+k)>.08))continue
 for(let k=i;k<i+3;k++)arr.push(pos.getX(k),pos.getY(k),pos.getZ(k))
 }
 let recess=new T.BufferGeometry()
 recess.setAttribute('position',new T.Float32BufferAttribute(arr,3));recess.computeVertexNormals()
 parts.push([recess,color,-.084])
 }
 function letter(ch,y,a,c){for(let p of contours(ch,0,y,a))cut(p,c)}
 function circle(x,y,a){let p=new T.Shape();for(let i=0;i<12;i++)p[i?"lineTo":"moveTo"](x+a*Math.cos(i*pi/6),y+a*Math.sin(i*pi/6));return p}
 let n=t%9+1
 if(t<9){letter('一二三四五六七八九'[n-1],1.07,2.16,blue);letter('萬',-1,2.15,red)}
 else if(t>=34){
 letter('春夏秋冬梅兰菊竹'[t-34],-.86,1.94,t<38?blue:green)
 for(let j=0;j<5;j++)cut(circle(.58*Math.cos(j*pi*.4),1.12+.58*Math.sin(j*pi*.4),.245),t<38?red:green)
 cut(circle(0,1.12,.19),0xc48527)
 }
 else if(t===33){let p=rounded(2.55,3.65,.18);p.holes.push(rounded(2.09,3.19,.11));cut(p,0x778597)}
 else if(t>=27)letter('東南西北中發'[t-27],0,3.16,t===31?red:t===32?green:blue)
 else if(t===18){
 let bird=new T.Shape();bird.moveTo(-1.3,-1.8);bird.lineTo(-.6,.3);bird.quadraticCurveTo(.2,2.6,1.32,1.12);bird.lineTo(.86,1);bird.quadraticCurveTo(.6,-.9,-.42,-.87);bird.lineTo(-1.3,-1.8);cut(bird,green);cut(circle(.61,1.86,.21),red)
 }else{
 let pattern=['','5','28','159','1379','13579','134679','1234679','12346789','123456789'][n]
 for(let id of pattern){
 let x=((id-1)%3-1)*.94,y=(1-Math.floor((id-1)/3))*1.36,c=id==5||n===7&&id<=3?red:id<4?blue:green
 if(t<18){
 let a=n===1?1.25:n===2?.74:.44
 let p=circle(x,y,a);p.holes.push(circle(x,y,a*.58));cut(p,c);let dot=circle(x,y,a*.34);islands.at(-1).holes.push(dot);let ring=surface.holes;cut(dot,c);ring.pop()
 }else{
 let p=new T.Shape()
 ;[[-.24,-.56],[.24,-.56],[.15,-.1],[.24,0],[.15,.1],[.24,.56],[-.24,.56],[-.15,.1],[-.24,0],[-.15,-.1]].forEach(([u,v],i)=>p[i?'lineTo':'moveTo'](x+u,y+v))
 cut(p,c)
 }
 }}
 parts.push([new T.ShapeGeometry([surface,...islands],6),ivory,0])
 return parts
}
// Close the ivory bevel with the perforated face instead of a solid cap
let pos=body.attributes.position,indices=[]
for(let i=0;i<pos.count;i+=3)if(![0,1,2].every(k=>pos.getZ(i+k)>.974))indices.push(i,i+1,i+2)
body.setIndex(indices)
const cache=new Map(),seen=new Map(),clamp=x=>Math.max(0,Math.min(1,x))
let renderer,audio,current
function tile(n){
 if(!cache.has(n)){
 const group=new T.Group()
 for(const [geo,c,z] of [[body,ivory,.325],[base,back,-.975],...carve(n).map(([g,c,d])=>[g,c,1.3+d])]){
 const mesh=new T.Mesh(geo,typeof c==='number'?mat(c,.4):c)
 mesh.position.z=z;group.add(mesh)}
 cache.set(n,group)}
 return cache.get(n).clone()
}
const triad=`varying vec2 uv0;
uniform float aspect,time,unit;
uniform vec3 activeSlots;
float hash(vec2 p){vec3 a=fract(p.xyx*vec3(.1031,.103,.0973));a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
float mist(vec2 p){float a=0.;for(int i=0;i<5;i++){a+=n(p)*exp2(-float(i)-1.);p=mat2(1.6,1.24,-1.24,1.6)*p;}return a;}
float ray(float x,float w){return w/(abs(x)+w);}
void main(){
 vec2 q=(uv0-.5)*vec2(aspect,1.);
 float t=time,h=-.226,depth=max(0.,h-q.y);
 float rip=n(q*vec2(39,485)+vec2(t*.6,t*2.))+n(q*vec2(13,233)-t);
 vec2 p=q;
 if(depth>0.)p=vec2(q.x+(rip-1.)*(.018+.24*depth),h+depth*1.8+(.02+.21*depth)*(rip-1.));
 float fog=mist(p*4.+vec2(-t*.045,0.));
 vec3 c=mix(vec3(.014,.032,.091),vec3(.32,.49,.64),pow(max(0.,.67-p.y),2.)*.86)+vec3(.31,.38,.55)*pow(fog,3.)*1.6;
 vec2 s=p*190.;float rnd=hash(floor(s));
 c+=smoothstep(.965,1.,rnd)*exp(-length(fract(s)-.5)*6.)*(.8+.4*sin(rnd*631.+t*4.));
 for(int i=0;i<4;i++){
 float k=float(i),x=p.x*6.+k*17.,ridge=h+.025+(abs(p.x)*.42+.21)*(1.-k*.19)*mist(vec2(x,k))-.024*k;
 c=mix(c,vec3(.035,.085,.142)*(2.-.55*k)+.02*fog,1.-smoothstep(ridge,ridge+.003,p.y));}
 for(int i=0;i<7;i++){
 float k=float(i),x=p.x-(.58-.043*k),y=p.y-h-.038*k;
 float r=.097-.007*k;
 if(abs(x)<r*.62&&y<.033&&y>-.04)c=vec3(.03,.03,.05)+vec3(1.,.55,.16)*step(.34,fract(x*110.))*step(.37,hash(vec2(floor(x*110.),k)))*step(.005,y)*step(y,.026);
 if(abs(x)<r&&abs(y-.032-.019*pow(abs(x)/r,3.))<.009)c=vec3(.017,.026,.051);
 c+=vec3(.84,.36,.07)*exp(-length(vec2(x,y-.017))*36.)*.42;}
 vec3 light=vec3(0);
 for(int i=0;i<3;i++){
 float k=float(i)-1.,dt=t-.55-.4*k;
 if(activeSlots[i]<.5||dt<0.)continue;
 vec3 col=i==0?vec3(1.,.48,.078):i==1?vec3(.12,1.,.53):vec3(.56,.73,1.);
 vec2 v=p/unit-vec2(k*1.21,.44+.23*(1.-abs(k)));
 float a=atan(v.y,v.x),r=length(v),on=smoothstep(0.,.21,dt);
 float b=fract(a/6.283+.75),edge=.49;
 float f=n(vec2(a*13.,r*4.-t*3.));
 float e=exp(-r*r*1.8)*.68;
 if(i==0){
 edge+=.085*(f-.5);
 e+=.9*ray(r-edge,.027)+pow(f,4.)*exp(-abs(r-edge)*3.)*2.+.5*step(r,edge);
 }else if(i==1){
 e+=(ray(r-edge,.017)+step(r,edge)*smoothstep(.39,.48,length(v-vec2(.16,.09))))*smoothstep(b,b+.05,dt*2.3);
 }else{
 float gap=fract(a*3.82-t);
 e+=ray(r-edge,.009)+3.*exp(-length(vec2(gap-.5,(r-edge)*12.))*9.)+ray(r-.64,.004)*.55;}
 float u=clamp((.19-p.y)/.38,0.,1.);
 float l=1.-smoothstep(dt*.01+.04,.12+dt*.01,abs(u-clamp((t-1.)/.55,0.,1.)));
 float line=p.x/unit-k*1.21*(1.-u*u)-sin(3.14159*u)*(.47*k+.17);
 if(u>0.&&u<1.&&t>1.)e+=ray(line,.012)*(.37+2.*l)*smoothstep(u,u+.05,(t-1.)*2.);
 if(depth>0.)e+=ray(v.x,.15)*(.45+rip*.3);
 light+=col*on*e;}
 vec2 j=(p-vec2(0.,-.19))*vec2(1.,4.);
 light+=vec3(1.,.91,.65)*exp(-abs(t-1.59)*10.)*(ray(length(j),.05)+ray(j.y,.004));
 if(depth>0.){c*=.48+.29*rip;light*=.25+.55*pow(rip,3.);}
 c+=1.-exp(-light);
 gl_FragColor=vec4(c*(1.-.43*dot(q,q)),1.);
}
`
const sky=`
varying vec2 uv0;
uniform float time,aspect,unit,tri,drift,warmth;
uniform vec3 activeSlots;
float h(vec2 p){return fract(sin(dot(p,vec2(41.31,73.7)))*43758.545);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
void main(){
 vec2 p=(uv0-.5)*vec2(aspect,1.);
 float lake=step(p.y,-.18),wave=noise(p*vec2(32,410)+time*.7);
 vec2 q=p;q.y=abs(p.y+.18)-.18;q+=lake*(wave-.5)*vec2(.058,.04);
 float g=noise(q*6.+time*drift)*.55+noise(q*21.)*.27+noise(q*64.)*.18;
 float band=exp(-abs(q.y+.36*q.x-.17+g*.19)*7.);
 vec3 c=vec3(.012,.034,.08)+vec3(.28,.38,.53)*exp(-abs(q.y+.19)*6.)+band*g*g*vec3(.69,.48,.87);
 vec2 cell=q*128.;c+=step(.975,h(floor(cell)))*exp(-length(fract(cell)-.5)*10.)*(.7+.4*sin(time*3.+cell.x));
 // Distant ridges and a lantern-lit pavilion mirrored at the shoreline
 for(int i=0;i<3;i++){
  float f=float(i);
  float ridge=-.15+.039*f+.09*noise(vec2(q.x*6.+39.*f,f))+.025*noise(vec2(q.x*48.,f));
  c=mix(c,vec3(.023,.062,.108)+.036*f,(1.-smoothstep(ridge,ridge+.004,q.y))*(.87-.25*f));
 }
 vec2 roof=vec2(q.x-aspect*.33,q.y+.175);
 for(int j=0;j<3;j++){
  float w=.119-.024*float(j),dx=abs(roof.x)/w;
  float y=roof.y-.054*float(j);
  if(dx<.75&&y>0.&&y<.044){
   c=vec3(.09,.049,.03);
   float slit=step(.23,fract(roof.x*75.))*step(.005,y)*step(y,.034);
   c+=slit*vec3(.95,.51,.16)*(.5+.44*noise(floor(roof*75.)));
  }
  float line=.044+.023*dx*dx*dx+.033*exp(-dx*4.);
  if(dx<1.&&y>line-.012&&y<line)c=vec3(.018,.024,.043);
  c+=vec3(.53,.24,.08)*exp(-abs(y-.024)*36.-dx*1.8);
 }
 c+=lake*vec3(.88,.44,.12)*pow(wave,4.)*exp(-abs(roof.x)*13.);
 for(int j=0;j<3;j++){
 float i=float(j)-1.;
 vec3 col=j==0?vec3(1.,.52,.115):j==1?vec3(.18,1.,.61):vec3(.67,.81,1.);
 vec2 u=(q-vec2(i*1.32*unit,.06+unit*(.82-.15*abs(i))))/unit;
 float r=length(u),a=atan(u.y,u.x),k=clamp((time-.15-.4*float(j))*3.,0.,1.)*activeSlots[j];
 float ring=abs(r-.51);
 float light=.25*exp(-r*r)+.013/(ring+.014);
 if(j==0)light+=exp(-abs(r-.5)*6.)*pow(noise(normalize(u)*15.+time*2.),3.)*4.;
 if(j==1)light*=smoothstep(-.08,.0,k-(a+3.142)/6.284)*smoothstep(.41,.5,length(u-vec2(.18,.07)));
 if(j==2)light+=pow(max(0.,cos(a*15.-time*6.)),12.)*exp(-ring*55.)*3.;
 float t=clamp((.04-q.y)/.19,0.,1.);
 float path=abs(q.x/unit-i*(1.-t*t)-.29*sin(3.14*t+i)*sin(3.14*t));
 light+=step(q.y,.04)*step(-.15,q.y)*smoothstep(1.05,1.55,time)*.006/(path+.006);
 c+=col*k*(light+lake*wave*wave*exp(-abs(u.x)*5.)*2.);
 }
 if(tri<.5){vec2 v=q-vec2(.11*aspect,.38);c+=vec3(.97,.86,.68)*step(length(v),.042)*step(.039,length(v-vec2(.014,.012)));}
 c*=mix(1.,.32+wave*.48,lake);
 c=mix(c,c.bgr*vec3(1.4,.96,.58),warmth);
 gl_FragColor=vec4(c,1.);
}`
// Independent stage coordinates in orthographic viewport heights.
const moonGarden=sky.slice(0,sky.indexOf('void main'))+`
void main(){
 vec2 p=(uv0-.5)*vec2(aspect,1.);
 float blur=smoothstep(.64,1.8,time);
 float water=step(p.y,-.054),wave=noise(p*vec2(42,620)+time*.56);
 vec2 q=p;q.y=abs(p.y+.054)-.054;q+=water*(wave-.5)*vec2(.034,.024);
 float g=noise(q*6.)*.53+noise(q*20.)*.28+noise(q*64.)*.19;
 float band=exp(-abs(q.x+.44*q.y-.26+g*.19)*8.);
 vec3 c=vec3(.016,.032,.084)+vec3(.35,.39,.55)*exp(-abs(q.y+.068)*6.)+band*g*g*vec3(.65,.55,.82);
 vec2 cell=q*94.;c+=step(.93,h(floor(cell)))*exp(-length(fract(cell)-.5)*9.)*(.95+.3*sin(time*2.+cell.x))*(1.-.72*blur);
 float r=length(q-vec2(.31*aspect,.224));
 c+=vec3(1.,.86,.66)*(.018/(r+.026)+1.-smoothstep(.033,.035+.009*blur,r));
 for(int i=3;i>=0;i--){
  float f=float(i);
  float ridge=-.069+.024*f+.16*abs(q.x)+.082*noise(vec2(q.x*6.+39.*f,f))+.022*noise(vec2(q.x*74.,f));
  c=mix(c,vec3(.024,.048,.073)+.059*f,(1.-smoothstep(ridge,ridge+.003+.016*blur,q.y))*(.98-.12*f));
 }
 c*=mix(1.,.31+wave*.51,water);
 float grain=noise(p*vec2(8,210)+noise(p*7.)*4.);
 float flame=exp(-abs(p.x+.44*aspect)*10.);
 if(p.y<-.134){
 c=vec3(.109,.051,.037)*(.56+grain)+vec3(1.,.55,.21)*pow(grain,4.)*(flame+.24*exp(-abs(p.x-.31*aspect)*15.));
 }
 c+=vec3(.82,.32,.062)*flame*.44*exp(-abs(p.y+.047)*7.);
 gl_FragColor=vec4(c,1.);
}`
function gardenTools(scene,own,random){
 const materials=new Map(),shapes=new Map()
 function part(shape,color,x,y,z,w,h,d,rot=0,parent=scene){
 if(!shapes.has(shape))shapes.set(shape,own(shape==='ball'?new T.SphereGeometry(1,18,12):shape==='trunk'?new T.CylinderGeometry(.37,1,1,9):new T.BoxGeometry()))
 if(!materials.has(color))materials.set(color,own(mat(color,.53)))
 const m=new T.Mesh(shapes.get(shape),materials.get(color))
 m.position.set(x,y,z);m.scale.set(w,h,d);m.rotation.z=rot;parent.add(m);return m
 }
 const shadowGeo=own(new T.PlaneGeometry(2,2)),shadowMat=own(new T.ShaderMaterial({transparent:true,depthWrite:false,vertexShader:'varying vec2 v;void main(){v=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 v;void main(){gl_FragColor=vec4(.01,.012,.01,.84*exp(-dot(v,v)*18.));}'}))
 function shadow(){let s=new T.Mesh(shadowGeo,shadowMat);scene.add(s);return s}
 function sliver(){
 const g=own(new T.PlaneGeometry(2,2,8,10)),a=g.attributes.position
 for(let i=0;i<a.count;i++){
 const x=a.getX(i),y=a.getY(i)
 a.setXYZ(i,x*Math.sqrt(Math.max(.0001,1-y*y))*(.75+.32*y),y-.15*Math.exp(-x*x*32)*Math.max(0,y),.26*x*x+.23*y*y)
 }
 g.computeVertexNormals();return g
 }
 return {part,shadow,sliver}
}
function PetalSilence({scene,slots,own,random,p,tone,handle}){
 const {part,shadow,sliver}=gardenTools(scene,own,random),index=p.focusIndex
 if(!slots[index])throw Error("Missing petal focus")
 handle.targets=[index]
 const ink=0x080912,rail=0x28110c
 for(let d of [-1,1]){
 part('box',rail,d*.77,.2,-.45,.057,.8,.06)
 for(let i=0;i<6;i++)part('box',rail,d*(.82+i*.026),.2,-.45,.009,.8,.02)
 }
 part('box',rail,0,.489,-.42,2,.061,.06,.033)
 part('box',rail,0,-.127,-.44,2,.027,.04)
 const lanternStand=new T.Group();scene.add(lanternStand)
 // Empty sill with a lit paper lantern.
 part('box',rail,0,-.113,0,.114,.019,.069,0,lanternStand)
 part('trunk',0xad5c36,0,-.038,0,.056,.139,.05,0,lanternStand).material.emissive.setHex(0x823102)
 for(let i=0;i<6;i++)part('ball',rail,0,-.098+i*.025,.003,.055,.002,.051,0,lanternStand)
 part('box',rail,0,.036,0,.091,.016,.063,0,lanternStand)
 const edgeLight=new T.PointLight(0x91b9ff,.009,.314);edgeLight.position.set(.08,.11,-.03);lanternStand.add(edgeLight)
 const branch=new T.Group();scene.add(branch)
 const petal=sliver(),blossoms=new T.InstancedMesh(petal,own(mat(0xf6aaa2,.49)),660),helper=new T.Object3D()
 own(blossoms);branch.add(blossoms)
 for(let i=0;i<22;i++){
 let y=.19+random()*.29,w=.065+random()*.37
 part('trunk',rail,w*.5,y,-.68,.005,w,.004,-1.27,branch)
 for(let j=0;j<6;j++){
 const x=w*(.57+.46*random()),b=y+.29*(x-w*.5)+random()*.065-.032
 for(let k=0;k<5;k++){
 const a=k*2*pi/5,s=.005+random()*.011,l=i*30+j*5+k
 helper.position.set(x+Math.cos(a)*s,b+Math.sin(a)*s,-.66+random()*.04);helper.rotation.set(random(),random(),a-pi/2);helper.scale.setScalar(s);helper.updateMatrix()
 blossoms.setMatrixAt(l,helper.matrix);blossoms.setColorAt(l,new T.Color().setScalar(.29+.65*random()))
 }
 }
 }
 const falling=Array.from({length:23},()=>({x:random(),y:random(),m:new T.Mesh(petal,blossoms.material)}))
 falling.forEach(o=>scene.add(o.m))
 const hero=new T.Mesh(petal,own(mat(0xffb1ba,.39)));scene.add(hero)
 hero.material.emissive.setHex(0x6b242e)
 const shade=shadow(),base=slots.map(shadow),top=new T.Vector3()
 const lantern=new T.Group();scene.add(lantern);lantern.position.set(0,-.049,-.27)
 const wick=part('ball',0xffb121,0,0,0,.017,.031,.018,0,lantern)
 for(const y of [-.061,.048])part('box',rail,0,y,0,.092,.009,.07,0,lantern)
 for(let d of [-1,1])part('box',rail,d*.038,-.004,.031,.005,.11,.005,0,lantern)
 part('trunk',rail,0,.059,0,.064,.022,.054,0,lantern)
 part('ball',0x935325,0,.077,0,.008,.012,.008,0,lantern)
 wick.material.emissive.setHex(0xffa733)
 const warm=new T.PointLight(0xff9237,.21,1.6);scene.add(warm)
 const glint=new T.PointLight(0xffad9c,.01,.32);scene.add(glint)
 let struck=false
 return (t,r,reduce)=>{
 const width=Math.min(r,1.84),u=width*.95/slots.length,s=Math.min(.22,u*1.16)
 lanternStand.position.set(.197*width,0,-.55);branch.position.set(-.52*width,0,0);branch.scale.x=width/1.66;branch.rotation.z=reduce?0:.018*Math.sin(t*32)*Math.exp(-t*5)
 lantern.position.x=-.464*width;warm.position.set(lantern.position.x,-.03,-.07)
 slots.forEach(({mesh,node},i)=>{
 const f=(i+.5)/slots.length-.5,x=f*.85*width,y=-.244+.156*f*f
 node.setPosition(x,y,-.19*f*f);mesh.position.copy(node.position);mesh.scale.setScalar(s/4.85);mesh.rotation.set(-.115,-.67*f,0)
 base[i].position.set(x,y-.51*s,-.19);base[i].scale.set(.77*s,.139*s,1)
 })
 top.set(0,2.425,0);slots[index].mesh.localToWorld(top)
 const end=top.clone().add(new T.Vector3((index<slots.length/2?1:-1)*s*.41,-1.15*s,.15))
 let a=clamp((t-.14)/.71),b=clamp((t-.85)/.68),c=1-(1-clamp((t-1.53)/.59))**2
 if(reduce)a=b=c=1
 const x0=-.31*width,x1=.18*width,x2=top.x*.84
 const x=x0+(x1-x0)*a+(x2-x1)*b+(end.x-x2)*c+.063*Math.sin(pi*b)-.032*Math.sin(pi*c)
 const y=.355-.132*a-.335*b+(end.y+.112)*c+.031*Math.sin(2*pi*a)
 const flip=reduce?0:Math.sin(pi*clamp((t-2.12)/.21))
 hero.position.set(x,y,-.595+.56*b+.22*c);hero.rotation.set(.42+1.4*Math.sin(12*a+6*b+4*c)*(1-c)+.76*c-.47*flip,.53*Math.sin(9*b+5*c),.72+7*a+4*b+2*c)
 hero.scale.set(.019,.027,.018)
 glint.position.set(x,y,.098);glint.intensity=.013*c
 shade.position.set(x,end.y,.082);shade.scale.set(.103-.066*c,.032-.019*c,1);shade.visible=b>.65
 falling.forEach(({x,y,m},i)=>{let f=(y+(reduce?0:t*.19))%1;m.position.set((x-.5)*width+.069*Math.sin(9*f+i),.5-.62*f,-.71);m.rotation.set(i+12*f,2*i,13*f);m.scale.setScalar(.004+.007*x)})
 if(!struck&&t>=2.12){tone(1875,2*end.x/r,.19);struck=true}
 }
}

const bambooRiver=sky.slice(0,sky.indexOf('void main'))+`
uniform vec2 caustic;
void main(){
 vec2 p=(uv0-.5)*vec2(aspect,1.);
 float g=noise(p*7.)*.53+noise(p*29.)*.28+noise(p*110.)*.19;
 float b=abs(p.x-.074);
 float sun=exp(-length(p-vec2(.078,.35))*3.);
 vec3 c=mix(vec3(.034,.134,.092),vec3(.88,.98,.79),sun+g*.31);
 for(int i=0;i<3;i++){
 float f=float(i);
 float y=.09+.48*b+.051*f+.13*g+.063*noise(vec2(p.x*7.,f));
 c=mix(c,vec3(.024,.112,.066)+g*vec3(.13,.21,.089)+.052*f,.69*(1.-smoothstep(y,y+.009,p.y)));
 }
 if(p.y<.108){
 float stream=noise(p*vec2(31,434)+time*.81);
 float river=.069+.48*(.11-p.y)+.122*g;
 c=mix(vec3(.012,.092,.061)+vec3(.31,.48,.27)*stream*stream,vec3(.046,.066,.041)*g+vec3(.9,.95,.37)*pow(g,6.),smoothstep(river,river+.005,b));
 if(p.y<-.051+.06*g){
 vec2 q=(p-caustic)*vec2(1.,2.);
 float t=max(time-1.71,0.);
 float f=exp(-dot(q,q)*(37.+166.*t))*smoothstep(1.71,1.84,time);
 float l=noise(p*vec2(47,115)+time*.33);
 c=vec3(.036,.056,.037)+vec3(.41,.52,.33)*g*g*g+vec3(.53,.68,.58)*pow(l,7.);
 c+=f*vec3(.23,1.,.55)*(.21+.88*exp(-abs(l-.5)*19.));
 c*=.53+.47*smoothstep(-.65,.12,p.x+1.37*smoothstep(0.,.6,time)-.73+.42*g);
 }}
 gl_FragColor=vec4(c,1.);
}`
function JadeCaustic({scene,slots,own,random,p,tone,handle,U}){
 const {part,shadow,sliver}=gardenTools(scene,own,random)
 const ids=[...new Set(p.tileIndices)]
 if(!ids.length||ids.some(i=>!Number.isInteger(i)||!slots[i]))throw Error("Jade tileIndices")
 handle.targets=ids
 U.caustic={value:new T.Vector2()}
 const white=own(mat(0xfff2ca,.29)),jade=own(mat(0x04764d,.2))
 jade.onBeforeCompile=sh=>{
 sh.uniforms.clock=U.time
 sh.vertexShader='varying vec3 xyz;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nxyz=position;')
 sh.fragmentShader='varying vec3 xyz;uniform float clock;\n'+sh.fragmentShader.replace('#include <emissivemap_fragment>',`
 float thickness=smoothstep(0.,.87,min(1.86-abs(xyz.x),2.51-abs(xyz.y)));
 float rim=pow(1.-abs(dot(normalize(vViewPosition),normal)),2.);
 float cloud=.5+.5*sin(5.*xyz.x+sin(9.*xyz.y)+xyz.z*3.);
 diffuseColor.rgb*=.67+.27*cloud;
 totalEmissiveRadiance+=vec3(.042,.43,.18)*(.37*(1.-thickness)+rim+.087*cloud);
 `)
 }
 slots.forEach(({mesh},i)=>{if(ids.includes(i))mesh.children.forEach(m=>m.material=m.material===ivory||m.material===back?jade:white)})
 const leaves=new T.InstancedMesh(sliver(),own(mat(0x315720,.43)),324);scene.add(leaves);own(leaves)
 const dummy=new T.Object3D()
 for(let i=0;i<36;i++){
 const d=i%2?1:-1,x=d*(.19+random()*.82),angle=-x*.27
 part('trunk',i%3?0x264629:0x537239,x,.37,-.69,.008+random()*.021,.94,.01,angle)
 for(let j=0;j<9;j++){
 dummy.position.set(x+random()*.18-.09,.16+random()*.41,-.61)
 dummy.rotation.set(random(),random(),d*(.6+random()*1.3));dummy.scale.set(.012,.036+.068*random(),.01)
 dummy.updateMatrix();leaves.setMatrixAt(i*9+j,dummy.matrix);leaves.setColorAt(i*9+j,new T.Color().setScalar(.41+random()))
 }}
 const sh=slots.map(shadow),light=new T.PointLight(0xa2ffda,.067,.46)
 scene.add(light)
 const path=[ids[0],ids[Math.floor(ids.length/2)],ids.at(-1)],stone=new T.Vector3()
 let heard=false
 return (t,r,reduce)=>{
 const w=Math.min(1.75,r),s=Math.min(.236,w*.197)
 const extra=slots.length-ids.length
 let j=0
 slots.forEach(({mesh,node},i)=>{
 const k=ids.indexOf(i)
 let x,y,size,tilt,angle
 if(k>=0){
 let f=k/Math.max(1,ids.length-1)-.5
 x=f*.71*w;y=-.235+.29*f*f+(k%2?.021:-.023);size=Math.min(s,w*.87/ids.length);tilt=k===0||k===ids.length-1?-.17:-.89;angle=.32*Math.sin(k*4+1)
 }else{
 x=((j+.5)/extra-.5)*.72*w;y=.015+.021*Math.cos(j*2);size=Math.min(.125,w*.72/extra);angle=Math.sin(j*9)*.24;tilt=-.88;j++
 }
 node.setPosition(x,y,-y);mesh.position.copy(node.position);mesh.rotation.set(tilt,-x*.39,angle);mesh.scale.setScalar(size/4.85)
 sh[i].position.set(x,y-.39*size,-.2);sh[i].scale.set(size*.96,size*.38,1)
 })
 const a=slots[path[0]].mesh.position,b=slots[path[1]].mesh.position,c=slots[path[2]].mesh.position
 stone.set(c.x*.47,-.394,.28);U.caustic.value.set(stone.x,stone.y)
 const u=reduce?1:clamp((t-.37)/1.26)*3
 light.position.copy(u<1?a:u<2?b:c).lerp(u<1?b:u<2?c:stone,u%1||+(u===3));light.position.z+=.156;light.intensity=.091*clamp(3-u)
 leaves.rotation.z=reduce?0:.08*(1-clamp(t/.6))+.012*Math.sin(t*4)
 if(t>=1.63&&!heard){tone(1623,.37,.32);heard=true}
 }
}

const canal=sky.slice(0,sky.indexOf('void main'))+`
void main(){
 vec2 p=(uv0-.5)*vec2(aspect,1.);
 float wave=.64*noise(p*vec2(16,118)+time*.33)+.36*noise(p*vec2(33,227)-time*.54);
 vec2 q=p;q.y=.20+abs(p.y-.20);if(p.y<.20)q+=.026*(wave-.5);
 float f=noise(q*vec2(5,12))*.62+noise(q*58.)*.38;
 vec3 c=mix(vec3(.99,.76,.59),vec3(.6,.66,.72),q.y+.25*f);
 c=mix(c,vec3(.43,.47,.51),1.-smoothstep(.31,.32,q.y-.16*f));
 vec2 d=(q-vec2(-.06,.205))*vec2(.55,1.);
 float arch=length(d);if(arch>.093&&arch<.135)c=vec3(.29,.27,.24)+.09*f;
 if(abs(q.x)>.28){
 float w=fract(abs(q.x)*5.);
 float roof=.37-.052*abs(w-.5)+.041*pow(2.*abs(w-.5),5.);
 if(q.y<roof)c=mix(vec3(.45,.35,.29),vec3(.16,.112,.09),step(roof-.036,q.y))+.07*f;
 if(q.y<roof-.05&&q.y>.228)c*=.31+.5*step(.57,fract(w*10.));
 c+=vec3(1.,.45,.13)*exp(-length(vec2(.21*(w-.46),q.y-.296))*57.);
 }
 if(p.y<.20)c*=.49+wave*.49;
 if(p.y<.07){
 float grain=.63*noise(p*vec2(4,38))+.37*noise(p*vec2(15,112));
 c=vec3(.18,.106,.064)*(.44+grain)+.13*pow(grain,5.);
 vec2 v=(p+vec2(0.,.175))/vec2(min(.603,.422*aspect),.227);
 float r=length(v),a=mod(atan(v.y,-v.x)+6.283,6.283)/1.5708;
 float s=fract(a);
 vec3 cols[4];cols[0]=vec3(1.,.31,.43);cols[1]=vec3(.31,.73,.26);cols[2]=vec3(.93,.22,.031);cols[3]=vec3(.59,.81,1.);
 int i=int(a)%4;
 vec3 col=mix(cols[i],cols[(i+1)%4],smoothstep(.53,1.,s));
 c+=col*exp(-abs(r-1.+.04*(grain-.5))*22.)*(.13+1.51*exp(-abs(a-time/.52)*3.));
 }
 gl_FragColor=vec4(c,1.);
}`
function SeasonWinds({scene,slots,own,random,p,tone,handle}){
 const {part,shadow,sliver}=gardenTools(scene,own,random)
 const active=Object.values(p.windMap||{}).filter(n=>slots.some(o=>o.n===n))
 if(!active.length)throw Error('windMap')
 handle.targets=active
 const supports=slots.map(shadow),bloom=sliver()
 const colors=[0xff8494,0x72ad59,0xec4917,0xd3f2ff]
 const leaves=colors.map(c=>own(mat(c,.39)))
 const spiral=Array.from({length:108},(_,i)=>{
 const k=Math.floor(i/27),m=new T.Mesh(bloom,leaves[k]);scene.add(m)
 return {m,k,s:random(),h:random(),phase:random()*6}
 })
 const lamp=new T.PointLight(0xffa174,.079,.61);scene.add(lamp)
 const dew=part('ball',0xdafcff,0,0,0,.018,.018,.018)
 const lotus=part('ball',0x598146,0,0,0,.109,.027,.049)
 const flowers=[]
 for(let i=0;i<13;i++){
 const m=new T.Mesh(bloom,leaves[0]);scene.add(m);flowers.push(m)
 m.rotation.z=(i-6)*.236;m.scale.set(.018,.049,.013)
 }
 const maple=new T.Group();scene.add(maple)
 for(let i=-3;i<=3;i++){
 const m=new T.Mesh(bloom,leaves[2]);maple.add(m);m.position.set(.035*Math.sin(i*.53),.035*Math.cos(i*.53),.003*i);m.rotation.z=-i*.53;m.scale.set(.016,.052-.006*Math.abs(i),.01)
 }
 const frost=[]
 for(let j=0;j<7;j++)for(let i=0;i<6;i++)frost.push(part('box',0xcaf1ff,0,0,.31,.002,.029,.003,i*pi/3))
 const sounded=new Set()
 return (t,r,reduce)=>{
 const w=Math.min(.603,.422*r),u=Math.min(.235,w*.59),phase=reduce?4:clamp(t/2.08)*4
 const a=phase*pi*.5,lift=.04*u*Math.sin(pi*clamp((t-2.08)/.48))
 slots.forEach(({mesh,node,n},i)=>{
 const k=n-27,theta=k*pi*.5,f=Math.sin(theta)
 node.setPosition(-Math.cos(theta)*w*.61,-.081+f*.134+lift,-f*.22)
 mesh.position.copy(node.position);mesh.rotation.set(-.15,.244-.23*Math.cos(theta),0);mesh.scale.setScalar(u/4.85)
 supports[i].position.set(mesh.position.x,mesh.position.y-.49*u-lift,-.37);supports[i].scale.set(.82*u,.17*u,1)
 if(phase>=k&&!sounded.has(k)){sounded.add(k);tone([870,1247,635,1950][k],-.72*Math.cos(theta),.12)}
 })
 if(phase>=4&&!sounded.has(4)){tone(131,0,.47,true);sounded.add(4)}
 lamp.position.set(-w*Math.cos(a),-.175+.22*Math.sin(a),.35);lamp.color.setHex(colors[Math.min(3,Math.floor(phase))])
 spiral.forEach(({m,k,s,h,phase:b})=>{
 let v=k+s,theta=v*pi*.5,progress=clamp((phase-v)*3)
 m.visible=active.includes(k+27)
 m.position.set(-w*Math.cos(theta)*(.9+.17*h),-.175+.22*Math.sin(theta)+.049*(h-.5)+.065*Math.sin(progress*pi),-.34*Math.sin(theta))
 m.rotation.set(b+progress*3,.43,b+progress*6);m.scale.setScalar((.004+.016*h)*(.36+.64*clamp((phase-v)*8)))
 })
 lotus.visible=active.includes(28);lotus.position.set(.37*w,.062,-.13)
 flowers.forEach((m,i)=>{m.visible=lotus.visible;m.position.set(.37*w+.041*Math.sin((i-6)*.236),.071+.041*Math.cos((i-6)*.236),-.11)})
 dew.visible=lotus.visible;dew.position.set(.37*w,.128+.09*Math.sin(pi*clamp(phase-1)),.015)
 if(phase>=4)dew.position.set(-w,-.163,.02)
 maple.visible=active.includes(29);maple.position.set(.875*w,-.214,.22);maple.rotation.set(.38,clamp(phase-2)*pi,-.61)
 frost.forEach((m,i)=>{const j=Math.floor(i/6);m.visible=active.includes(30);m.position.set((j-3)*w*.13,-.38+.023*Math.cos(j*5),.319);m.scale.y=.036*clamp((phase-3)*8-j)})
 }
}

const alpine=sky.slice(0,sky.indexOf('void main'))+`
void main(){
 vec2 p=(uv0-.5)*vec2(aspect,1.);
 vec2 uv=p-vec2(-.24*aspect,.279);
 float cloud=noise(p*vec2(4.,17.)-time*.33)*.59+noise(p*vec2(22.,68.)-time*.59)*.29+noise(p*141.)*.12;
 vec3 c=mix(vec3(1.,.76,.49),vec3(.18,.32,.53),smoothstep(.24,.53,p.y));
 float halo=exp(-length(uv)*8.);
 c+=halo*vec3(.67,.47,.26);
 c=mix(c,vec3(.98,.84,.72)-.43*cloud,smoothstep(.48,.71,cloud));
 for(int i=3;i>=0;i--){
 float k=float(i),x=p.x+.33*k;
 float ridge=.059+.036*k+.08*noise(vec2(x*8.,k))+.052*noise(vec2(x*22.,k))+.037*noise(vec2(x*79.,k));
 vec3 tint=mix(vec3(.063,.101,.071),vec3(.64,.52,.39),k*.3);
 c=mix(c,tint+.041*cloud,1.-smoothstep(ridge,ridge+.004,p.y));
 c=mix(c,vec3(1.,.85,.69),.87*smoothstep(.36,.96,cloud)*exp(-abs(p.y-ridge+.047)*17.));
 }
 float clear=smoothstep(.02,.72,time);
 float ray=noise(vec2(atan(uv.y,uv.x)*16.,1.));
 c+=vec3(1.,.68,.33)*clear*(halo*.75+1.-smoothstep(.017,.019,length(uv))+pow(ray,3.)*exp(-length(uv)*3.)*.8);
 if(p.y<-.017){
 float tile=fract(p.x*3.+step(p.y,-.199)*.5);
 float edge=smoothstep(.0,.022,min(tile,1.-tile));
 float grain=noise(p*vec2(168,270));
 c=(vec3(.241,.213,.181)*(.65+.46*grain))*(.55+.45*edge);
 c+=vec3(.97,.58,.25)*exp(-abs(p.x+.35-.32*time)*8.)*(.57+.25*grain);
 if(p.y<-.165&&p.y>-.192)c*=.44;
 }
 gl_FragColor=vec4(c,1.);
}`
function votive(part,parent,bronze){
 const dark=0x402b19
 part('ball',bronze,0,.014,0,.121,.028,.05,0,parent)
 // Cast bronze incense burner.
 part('ball',bronze,0,.105,0,.114,.082,.076,0,parent)
 for(let j=0;j<4;j++)part('ball',dark,0,.16+j*.019,0,.109-.019*j,.01,.066-.01*j,0,parent)
 for(const d of [-1,1])part('trunk',bronze,d*.12,.152,0,.014,.101,.017,-d*.42,parent)
 part('ball',bronze,0,.242,0,.021,.021,.02,0,parent)
}
function CloudSteps({scene,slots,own,random,p,tone,handle}){
 const {part,shadow}=gardenTools(scene,own,random),rows=p.rowSlots
 if(!rows||![...rows.back,...rows.front].every(k=>slots[k])||new Set([...rows.back,...rows.front]).size!==slots.length||!slots[rows.hero])throw Error('rowSlots')
 handle.targets=[rows.hero]
 const bronze=new T.Group();scene.add(bronze);votive(part,bronze,0x51412b)
 bronze.position.set(.155,.152,-.46);bronze.scale.setScalar(.91)
 for(let j=0;j<10;j++)part('box',j%2?0x574734:0x847258,.15,.141-.015*j,-.45+.013*j,.243+.023*j,.015,.062)
 for(let d of [-1,1]){
 part('trunk',0x50331b,d*.72,-.026,-.14,.075,.16,.07)
 part('ball',0xfca64d,d*.72,.057,-.136,.034,.054,.036).material.emissive.setHex(0xbd5509)
 }
 const haze=Array.from({length:36},(_,j)=>part('ball',0xb7a79a,j%2?.72:-.72,0,-.11,.004,.011,.006))
 Object.assign(haze[0].material,{transparent:true,opacity:.19,depthWrite:false})
 const shadows=slots.map(shadow),light=new T.PointLight(0xffc168,.098,.57),hero=new T.PointLight(0xffdf9a,0,.28)
 scene.add(light,hero)
 const rays=rows.back.slice(1).map(()=>part('box',0xffc461,0,0,-.108,.006,.15,.005,-.23))
 if(rays.length)Object.assign(rays[0].material,{transparent:true,opacity:.41,depthWrite:false,emissive:new T.Color(0xffc367)})
 let rang=false
 return (t,r,reduce)=>{
 const w=Math.min(1.67,r),s=Math.min(.204,w*.89/Math.max(rows.front.length,rows.back.length))
 for(const [arr,front] of [[rows.back,false],[rows.front,true]]){
 arr.forEach((k,i)=>{
 const {mesh,node}=slots[k],x=(i-(arr.length-1)/2)*s*.92,y=front?-.295:-.069
 node.setPosition(x,y,front?.18:-.12);mesh.position.copy(node.position);mesh.rotation.set(-.097,-.18*x,0);mesh.scale.setScalar(s*(front?1:.84)/4.85)
 shadows[k].position.set(x,y-s*(front?.52:.43),front?.06:-.24);shadows[k].scale.set(s*.76,s*.13,1)
 if(!front&&i>0){const ray=rays[i-1];ray.position.set(x-s*.46,-.163,-.028);ray.visible=t>1.55&&t<2.25;ray.scale.x=.006*Math.exp(-Math.abs(x-w*(t-1.88))*9)}
 })
 }
 if(!rang&&t>=.71){tone(192,-.37,1.61);rang=true}
 if(t<.73)light.position.set(-.24*w+(.15+.24*w)*clamp(t/.73),.279-.187*clamp(t/.73),-.21)
 else{
 const front=t>1.55,arr=front?rows.front:rows.back
 light.intensity=arr.length?.115:0
 light.position.set((clamp(front?(t-1.55)/.68:(t-.73)/.82)-.5)*s*arr.length,front?-.225:-.004,front?.339:.018)
 }
 hero.position.copy(slots[rows.hero].mesh.position);hero.position.y+=s*.52;hero.position.z+=.089;hero.intensity=.045*Math.sin(pi*clamp((t-2.23)/.18))
 haze.forEach((m,j)=>{const a=(j/36+(reduce?0:t*.37))%1;m.position.set((j%2?1:-1)*(.72+.099*a+.022*Math.sin(11*a)),.087+.231*a,-.108);m.scale.x=.003+.012*a})
 }
}

const shrine=sky.slice(0,sky.indexOf('void main'))+`
uniform vec2 origin;
void main(){
 vec2 p=(uv0-.5)*vec2(aspect,1.);
 float g=.061*noise(p*vec2(14,313))+.083*noise(p*18.);
 vec3 c=vec3(.121,.041,.023)+g*.37;
 if(p.x<-.39&&p.y>.039&&p.y<.412){
 float lattice=step(.16,fract(p.x*26.))*step(.096,fract(p.y*19.));
 c+=lattice*vec3(.73,.602,.441)*(.73+g);
 }
 c+=vec3(.9,.711,.51)*pow(noise(vec2(2.,(p.x+p.y*1.38)*17.)),3.)*exp(-abs(p.x+.16+p.y*1.38)*4.)*.7;
 if(p.y<.026){
 c=vec3(.166,.077,.038)+g*vec3(1.,.54,.17);
 vec2 v=p-origin;
 float depth=length(vec2(v.x,v.y*1.46));
 float t=max(0.,time-.28);
 for(int i=0;i<3;i++){
 float width=abs(depth-.89*t+.047*float(i));
 c+=vec3(1.,.56,.086)*exp(-width*180.)*exp(-1.36*t)*step(.28,time);
 }
 if(p.y<-.398)c*=.41;
 }
 gl_FragColor=vec4(c,1.);
}`
function BellPulse({scene,slots,own,random,p,tone,handle,U}){
 const {part,shadow}=gardenTools(scene,own,random)
 const {bellAnchor,groupAnchors}=p
 if(!bellAnchor||!groupAnchors?.length||groupAnchors.some(g=>!g.indices.every(k=>slots[k])))throw Error('Bell anchors')
 const temple=new T.Group();scene.add(temple)
 const icon=new T.Group();votive(part,icon,0xac762e)
 for(let y=0;y<3;y++){
 part('box',0x613f25,-.023,.044+.132*y,-.59-.14*y,.743,.039,.1,0,temple)
 for(let j=0;j<5;j++){
 const b=icon.clone();b.position.set((j-2)*.141,.067+.132*y,-.55-.14*y);b.scale.setScalar(.46);temple.add(b)
 }}
 for(let d of [-1,1]){
 part('trunk',0x631e0e,d*.417,.261,-.47,.046,.58,.044)
 for(let i=0;i<4;i++)part('box',0xa37635,d*.414,.11*i+.059,-.46,.087,.016,.089)
 }
 const bell=new T.Group();scene.add(bell)
 const metal=own(new T.MeshStandardMaterial({color:0xc2873e,roughness:.39,metalness:.46,side:T.DoubleSide}))
 const profile=[[.01,0],[.059,-.036],[.078,-.052],[.088,-.178],[.107,-.242],[.112,-.251],[.104,-.258],[.091,-.25],[.071,-.094],[.003,-.069]]
 const body=new T.Mesh(own(new T.LatheGeometry(profile.map(a=>new T.Vector2(a[0],a[1])),48)),metal)
 bell.add(body)
 const rim=own(new T.TorusGeometry(1,.034,8,48))
 for(const [y,r] of [[-.048,.078],[-.065,.079],[-.179,.089],[-.215,.1],[-.225,.103],[-.249,.111]]){
 const m=new T.Mesh(rim,metal);m.position.y=y;m.rotation.x=pi*.5;m.scale.setScalar(r);bell.add(m)
 }
 const silk=new T.Group();bell.add(silk);silk.position.set(.016,-.209,.113)
 part('box',0x931409,0,-.061,0,.006,.119,.006,0,silk)
 for(let j=-4;j<=4;j++)part('trunk',0xb51b05,j*.003,-.129,0,.0025,.074,.003,j*.047,silk)
 bell.rotation.x=-.17
 const flames=[-1,1].map(d=>part('ball',0xff980c,d*.715,-.064,.28,.011,.043,.014))
 flames[0].material.emissive.setHex(0xff8c2c)
 const smoke=Array.from({length:37},()=>part('ball',0xccc4b9,-.508,0,-.21,.01,.021,.013))
 Object.assign(smoke[0].material,{transparent:true,opacity:.139,depthWrite:false})
 const light=new T.PointLight(0xffc47e,.32,1.65);light.position.set(-.119,.411,.197);scene.add(light)
 const shades=slots.map(shadow)
 const rings=groupAnchors.map(g=>{
 const lamp=new T.PointLight(0xffb74c,0,.285);scene.add(lamp)
 return {...g,lamp,heard:false}
 })
 U.origin={value:new T.Vector2()}
 handle.targets=rings.map(g=>g.indices)
 let previous=0,strike=false
 return(t,r,reduce)=>{
 const w=Math.min(1.72,r),wave=Math.max(0,t-.28)*.89
 if(previous!==w){
 previous=w
 bell.position.set(bellAnchor.x*w,bellAnchor.y,.037)
 U.origin.value.set(bell.position.x,bell.position.y-.251)
 for(const g of rings){
 const x=g.x*w,y=g.y,s=Math.min(.148,w*.117)
 g.radius=Math.hypot(x-bell.position.x,(y-U.origin.value.y)*1.46)
 g.lamp.position.set(x,y+s*.48,-y+.115)
 g.indices.forEach((k,i)=>{
 const {mesh,node}=slots[k],px=x+(i-(g.indices.length-1)/2)*s*.798
 node.setPosition(px,y,-y);mesh.position.copy(node.position);mesh.rotation.set(-.121,-.08-.19*x,0);mesh.scale.setScalar(s/4.85)
 shades[k].position.set(px,y-s*.51,-y-.086);shades[k].scale.set(.69*s,.127*s,1)
 })
 }}
 if(t>=.28&&!strike){tone(296,.69,.14,true);tone(114,.65,2.1);tone(173,.61,1.75);strike=true}
 let far=0
 for(const g of rings){
 far=Math.max(far,g.radius)
 if(wave>=g.radius&&!g.heard){g.heard=true;g.start=t}
 g.lamp.intensity=g.heard?.04*Math.exp(-9*(t-g.start)):0
 }
 bell.rotation.z=reduce?0:.0349066*Math.sin(5.61*t)*Math.exp(-.53*t)
 silk.rotation.z=reduce?0:.22*Math.sin(6.8*Math.max(0,t-.18))*Math.exp(-.9*t)
 flames.forEach((m,i)=>{m.rotation.z=(i?-1:1)*.44*Math.sin(pi*clamp((wave-far)*3))})
 smoke.forEach((m,i)=>{
 let a=(i/37+(reduce?0:t*.33))%1
 m.position.set(-.395*w+.041*Math.sin(7*a)-.1*Math.exp(-Math.abs(wave-.66*w)*7),.009+.419*a,-.208)
 m.scale.x=.004+.022*a
 })
 }
}

const mapleLake=sky.slice(0,sky.indexOf('void main'))+`
uniform float lanterns;
uniform vec2 splash;
void main(){
 vec2 p=(uv0-.5)*vec2(aspect,1.);
 float shore=.015,water=step(p.y,shore),wave=noise(p*vec2(35,508)+time*.7);
 vec2 q=p;q.y=abs(p.y-shore)+shore;q+=water*(wave-.5)*vec2(.026,.025);
 float cloud=noise(q*9.+vec2(.05*time,0.))*.46+noise(q*36.)*.35+noise(q*134.)*.19;
 vec3 c=mix(vec3(1.,.561,.275),vec3(.057,.071,.177),smoothstep(.14,.48,q.y+.17*(cloud-.5)));
 c+=vec3(.88,.51,.16)*exp(-length(q-vec2(-.179,.17))*6.);
 for(int i=0;i<4;i++){
  float f=float(i),ridge=.159+.048*noise(vec2(q.x*7.,f))+.042*noise(vec2(q.x*38.,f))-.034*f+.035*abs(q.x);
  c=mix(c,vec3(.319,.224,.239)-f*vec3(.081,.053,.061)+cloud*.039,1.-smoothstep(ridge,ridge+.005,q.y));
 }
 vec2 d=q-vec2(aspect*.18,.055);
 for(int j=0;j<7;j++){
  float f=float(j);
  float w=.137-.009*f,dx=abs(d.x)/w,y=d.y-.055*f;
  float on=smoothstep(f-.13,f+.59,lanterns*7.);
  if(dx<.688&&y>0.&&y<.053){
   c=vec3(.097,.036,.019);
   float slit=step(.31,fract(d.x*97.))*step(.006,y)*step(y,.042);
   c+=slit*vec3(1.,.48,.081)*(.16+on*.84);
  }
  float curve=.049+.024*dx*dx*dx+.024*exp(-dx*5.);
  if(dx<1.&&y>curve-.012&&y<curve)c=vec3(.038,.019,.025);
  c+=vec3(.42,.119,.035)*on*exp(-abs(y-.031)*44.-dx*1.49);
 }
 c*=mix(1.,.36+.51*wave,water);
 c+=water*exp(-abs(d.x)*19.)*vec3(.87,.34,.054)*pow(wave,3.)*lanterns;
 if(p.y<-.142){
 float grain=noise(p*vec2(24.,436.));
 c=vec3(.11,.041,.025)*(.79+.6*grain)+vec3(.85,.37,.112)*pow(grain,4.)*exp(-abs(p.x+.16)*4.);
 }
 if(time>1.65){
 vec2 v=(p-splash)*vec2(1.,3.);
 float radius=(time-1.65)*.38;
 c+=vec3(1.,.66,.21)*exp(-abs(length(v)-radius)*141.)*exp(-radius*6.);
 }
 gl_FragColor=vec4(c,1.);
}`
function MapleReturn({scene,slots,own,random,p,tone,handle,U}){
 const {part,shadow}=gardenTools(scene,own,random)
 const order=p.tileAnchors.slice().sort((a,b)=>a.x-b.x)
 if(order.length!==slots.length||order.some(o=>!slots[o.k]))throw Error('tileAnchors')
 handle.targets=order.map(o=>o.k)
 U.lanterns={value:0};U.splash={value:new T.Vector2()}
 const maple=new T.Shape()
 maple.moveTo(0,0)
 for(let k=-3;k<=3;k++){
 const length=1.64-.251*Math.abs(k)
 for(let j=0;j<=12;j++){
 const theta=k*.56+(j-6)*.047,rad=length*(.32+.68*(1-Math.abs((j-6)/6)))*(j%2?.85:1)
 maple.lineTo(Math.sin(theta)*rad,Math.cos(theta)*rad)
 }}
 maple.lineTo(0,0)
 const shape=own(new T.ShapeGeometry(maple)),fire=own(mat(0xe64b0c,.32));fire.emissive.setHex(0x672503)
 const leaf=new T.Group();scene.add(leaf)
 const leafBody=new T.Mesh(shape,fire);leaf.add(leafBody)
 for(let i=-3;i<=3;i++){
 const a=i*.56,len=1.62-.26*Math.abs(i)
 part('box',0xffaa39,Math.sin(a)*len*.5,Math.cos(a)*len*.5,.014,.014,len,.014,-a,leaf)
 }
 part('trunk',0xc87022,0,-.27,0,.028,.54,.022,0,leaf)
 const canopy=own(new T.InstancedMesh(shape,fire,319)),helper=new T.Object3D();scene.add(canopy)
 for(let i=0;i<319;i++){
 let x=(.17+random()*.79)*(i%2?1:-1)
 helper.position.set(x,.566-.36*Math.abs(x)*random(),-.61+random()*.12)
 helper.rotation.set(random()*2,random()*2,random()*6);helper.scale.setScalar(.008+.037*random());helper.updateMatrix()
 canopy.setMatrixAt(i,helper.matrix);canopy.setColorAt(i,new T.Color().setScalar(.14+.82*random()))
 }
 const loose=Array.from({length:17},()=>{const m=new T.Mesh(shape,fire);scene.add(m);m.scale.setScalar(.006+.009*random());return m})
 const outline=slots.map(({mesh})=>{
 const m=own(ivory.clone())
 for(const part of mesh.children)if(part.material===ivory)part.material=m
 m.onBeforeCompile=sh=>{
 sh.uniforms.phase=m.userData.phase={value:1}
 sh.vertexShader='varying float dy;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ndy=position.y;')
 sh.fragmentShader='varying float dy;uniform float phase;\n'+sh.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance*=smoothstep(1.89,2.31,dy*phase);')
 }
 return m
 })
 const shadows=slots.map(shadow)
 let drop=false,tap1=false,tap2=false
 return (t,r,reduce)=>{
 const width=Math.min(r,1.84),height=Math.min(.245,width*.95/order.length)
 const f=reduce?1:clamp((t-.12)/1.36),fly=clamp((t-1.48)/.17),ret=clamp((t-1.91)/.82)
 const x=width*(-.404+f*.776+fly*.068)
 leaf.position.set(x,-.174+.118*f+.085*Math.sin(f*pi)+height*.57+(1-f)**6*.446-(height*.57+.039)*fly,.071)
 leaf.rotation.set(.28+(1-f)*1.8+.876*fly,.89*Math.sin(pi*4*f)+pi*(1-clamp(f*3)),.63+f*4.2)
 leaf.scale.setScalar(.045);leaf.visible=t<2.2
 U.splash.value.set(.44*width,-.095)
 U.lanterns.value=order.filter(o=>o.x*width<x).length/order.length
 order.forEach(({k,x},i)=>{
 const {mesh,node}=slots[k],g=(i+.5)/slots.length
 node.setPosition(x*width,-.174+.118*g,.054-.14*g)
 mesh.position.copy(node.position);mesh.scale.setScalar(height*(1.11-.26*g)/4.85);mesh.rotation.set(-.082,.236,0)
 shadows[k].position.set(x*width,node.position.y-height*(.534-.12*g),-.2);shadows[k].scale.set(height*.67,height*.11,1)
 const m=outline[k]
 if(m.userData.phase)m.userData.phase.value=t>1.91?-1:1
 m.emissive.setRGB(1.,.418,.087).multiplyScalar(Math.exp(-Math.abs(g-(t>1.91?1-ret:f))*31))
 })
 loose.forEach((m,i)=>{const a=(i*.387+t*.28)%1;m.position.set(.82*Math.sin(1.6*i+a),.53-.692*a,-.33);m.rotation.set(i+a*6,i,a*7)})
 if(t>=1.65&&!drop){tone(720,.83,.114);drop=true}
 if(t>=1.91&&!tap1){tone(181,.46,.25,true);tap1=true}
 if(t>=2.19&&!tap2){tone(126,.31,.21,true);tap2=true}
 }
}

const storm=sky.slice(0,sky.indexOf('void main'))+`
void main(){
 vec2 p=(uv0-.5)*vec2(aspect,1.);
 float w=noise(p*vec2(48,374)+time*.95);
 float water=step(p.y,-.07);
 vec2 q=p;q.y=abs(p.y+.07)-.07;q+=water*(w-.5)*vec2(.061,.023);
 float cloud=.53*noise(q*8.+time*.13)+.27*noise(q*21.)+.2*noise(q*81.);
 vec3 c=vec3(.023,.116,.153)+vec3(.341,.571,.663)*exp(-length(q-vec2(.189,.337))*3.7)*cloud*2.;
 for(int i=0;i<4;i++){
 float f=float(i),y=.183-.071*f+abs(q.x)*.157+.101*noise(vec2(q.x*7.,f))+.027*noise(vec2(q.x*42.,f));
 c=mix(c,vec3(.151,.249,.266)-f*vec3(.045,.064,.068),1.-smoothstep(y,y+.012,q.y));
 }
 c+=vec3(.56,.67,.7)*cloud*exp(-abs(q.y+.051)*15.);
 c*=mix(1.,.23+.72*w,water);
 c+=water*vec3(.14,.44,.47)*pow(w,5.)*exp(-abs(p.x-.16)*5.);
 gl_FragColor=vec4(c,1.);
}`
function DragonPearls({scene,slots,own,random,p,tone,handle}){
 const {part}=gardenTools(scene,own,random)
 const groups=p.pearlGroups.map(g=>g.slice()).sort((a,b)=>Number(b.includes(p.hero))-Number(a.includes(p.hero)))
 if(!slots[p.hero]||!groups[0]?.includes(p.hero)||groups.flat().some(k=>!slots[k]))throw Error('pearlGroups')
 handle.targets=groups
 const path=new T.CatmullRomCurve3([[-1,.192,0],[-.74,.334,0],[-.55,.118,0],[-.283,.316,0],[-.047,.185,0],[.124,.32,0],[.228,.127,0],[.088,.078,0],[-.097,.305,0],[-.245,.197,0]].map(v=>new T.Vector3(...v)))
 const carp=new T.Group();scene.add(carp)
 const head=new T.Group();carp.add(head)
 const sea=0x07696b,blue=0x0a434a,gold=0xdf9d42,teal=0x158c88
 part('ball',sea,0,0,0,.068,.053,.049,0,head)
 part('ball',teal,.058,-.011,.009,.055,.025,.034,-.12,head)
 part('ball',blue,.052,-.043,.002,.057,.009,.026,.029,head)
 const feelers=[]
 for(const d of [-1,1]){
 part('ball',gold,.039,.018,.035*d,.015,.007,.008,-.49,head).material.emissive.setHex(0xff8209)
 part('ball',0x241503,.044,.017,.042*d,.003,.006,.003,0,head)
 part('ball',blue,.091,-.002,.021*d,.011,.006,.007,0,head)
 part('trunk',0xffedbd,.081,-.033,.019*d,.004,.018,.005,pi,head)
 part('trunk',gold,-.059,.069,.038*d,.009,.135,.01,.86,head)
 part('trunk',gold,-.075,.1,.038*d,.006,.056,.007,.23,head)
 for(let j=0;j<6;j++)part('trunk',teal,-.056,.038-.012*j,.037*d,.016,.11,.009,1.03+.23*j,head)
 const curve=new T.CatmullRomCurve3([[.076,-.019,0],[.12,-.063,.025*d],[.19,-.072,.035*d],[.21,-.019,.042*d]].map(v=>new T.Vector3(...v)))
 const m=new T.Mesh(own(new T.TubeGeometry(curve,21,.0021,5,false)),own(mat(0xd39e62,.44)));head.add(m);feelers.push(m)
 }
 const bones=[],spine=own(new T.SphereGeometry(1,17,12)),skin=own(mat(sea,.21))
 skin.onBeforeCompile=sh=>{
 sh.vertexShader='varying vec3 point;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\npoint=position;')
 sh.fragmentShader='varying vec3 point;\n'+sh.fragmentShader.replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nnormal=normalize(normal+.13*sin(point*vec3(18.,29.,24.)));')
 }
 for(let i=0;i<48;i++){
 const m=new T.Mesh(spine,skin)
 const fin=part('trunk',i%3?teal:gold,0,.94,0,.18,1.34,.13,.69,m)
 carp.add(m);bones.push(m)
 }
 const pearls=groups.map((g,i)=>{
 const body=part('ball',0x42cd99,0,0,0,.03,.03,.03)
 body.material=own(mat(0x26c48e,.12))
 const ring=new T.Mesh(own(new T.TorusGeometry(1,.022,5,40)),own(new T.MeshBasicMaterial({color:0x74ffca,transparent:true})))
 scene.add(ring)
 return {body,ring}
 })
 const spray=own(new T.InstancedMesh(spine,own(mat(0x9ae4e6,.13)),328));scene.add(spray)
 const dummy=new T.Object3D(),drops=Array.from({length:328},()=>[random(),random(),random()])
 const lamp=new T.PointLight(0x7effcd,.113,.44);scene.add(lamp)
 let low=false,cry=false,crash=false,tail=false
 return(t,r,reduce)=>{
 const w=Math.min(1.84,r),unit=w/1.84
 carp.scale.set(unit,.92,1);carp.position.z=-.54
 const u=reduce?1:clamp(t/2.2),rise=clamp((t-2.2)/.41),tip=path.getPointAt(u),turn=path.getTangentAt(u)
 head.position.copy(tip);head.position.y+=.118*rise;head.rotation.z=Math.atan2(-turn.y,-turn.x)+rise*.29;head.scale.x=turn.x>0?-1:1
 bones.forEach((m,i)=>{
 const v=u-.012*(i+1)
 m.visible=v>=0
 if(!m.visible)return
 const dir=path.getTangentAt(v),thickness=.045*(1-i/56)
 m.position.copy(path.getPointAt(v));m.position.y+=.118*rise*Math.exp(-i*.21)
 m.rotation.z=Math.atan2(dir.y,dir.x);m.scale.set(.048,thickness,thickness)
 })
 feelers.forEach((m,i)=>m.rotation.z=.17*Math.sin(8*t-i))
 groups.forEach((g,i)=>{
 const f=i/Math.max(1,groups.length-1),px=w*(-.343+.71*f),y=-.203+.143*f,s=Math.min(.197,w*.63/Math.max(2,groups.length))*(1.49-.95*f)
 const pulse=clamp((t-(1-f)*1.83)*4),lift=i?0:clamp((t-2.45)*2.05)
 g.forEach((k,j)=>{
 const {mesh,node}=slots[k]
 node.setPosition(px+(j-(g.length-1)*.5)*s*.812,y+.023*j+.056*lift,.37-.32*f)
 mesh.position.copy(node.position);mesh.rotation.set(-.13,-.287*(1-lift),.124*(1-lift));mesh.scale.setScalar(s/4.85)
 })
 const {body,ring}=pearls[i]
 body.position.set(px,.08-.077*f,-.17);body.scale.setScalar(s*.23);body.material.emissive.setRGB(.21*pulse,.78*pulse,.48*pulse)
 ring.position.set(px,y-s*.52,-.103);ring.scale.set(s*.91*pulse,s*.166*pulse,.001);ring.material.opacity=.54*pulse
 })
 lamp.position.copy(pearls[Math.round((1-clamp(t/1.94))*(groups.length-1))].body.position);lamp.position.z=.152
 drops.forEach(([a,b,c],i)=>{
 const f=clamp((t-2.2-a*.36)/.852)
 dummy.position.set(w*(-.343+(i%2?1:-1)*(.106+f*.21*c)),-.245+f*(1.2+b*.72)-1.97*f*f,.22-.54*c)
 dummy.scale.setScalar(.007*unit*Math.sin(f*pi)*(1+c));dummy.scale.y*=2.1
 dummy.rotation.z=i%2?-.47:.47;dummy.updateMatrix();spray.setMatrixAt(i,dummy.matrix)
 })
 spray.instanceMatrix.needsUpdate=true
 if(!low){tone(79,.68,1.98);low=true}
 if(t>=2.2&&!cry){tone(237,-.49,.44,true);cry=true}
 if(t>=2.32&&!crash){tone(99,-.76,.51,true);tone(127,.76,.46,true);crash=true}
 if(t>=2.96&&!tail){tone(1143,-.22,.19);tail=true}
 }
}

const inkBasin=sky.slice(0,sky.indexOf('void main'))+`
void main(){
 vec2 p=(uv0-.5)*vec2(aspect,1.)-vec2(.045,.154);
 float seal=smoothstep(1.7,1.99,time);
 float r=length(p),a=atan(p.y,p.x);
 float twist=1.-smoothstep(.19,.72,r);
 float swirl=a+twist*(9.*r+time*(1.1+seal));
 vec2 q=vec2(cos(swirl),sin(swirl))*r;
 float m=.51*noise(q*7.)+.24*noise(q*27.)+.17*noise(q*71.)+.08*noise(q*227.);
 float streak=abs(fract(5.*r+1.5*m+swirl*.477465)-.5);
 vec3 c=vec3(.021,.022,.026)+vec3(.33,.28,.21)*m*m;
 c+=vec3(.82,.54,.21)*exp(-streak*12.-r*3.2)*smoothstep(.4,.62,m);
 c+=vec3(1.,.672,.289)*exp(-r*(6.+24.*seal))*m*2.;
 c*=.48+.52*smoothstep(.24,.57,m);
 c+=vec3(.56,.35,.16)*pow(noise(p*410.),12.)*step(.47,m);
 gl_FragColor=vec4(c,1.);
}`
function InkVortex({scene,slots,own,p,random,handle,tone}){
 const {left,right}=p
 if(left===right||!slots[left]||!slots[right])throw Error('ink heroes')
 const middle=slots.filter((_,k)=>k!==left&&k!==right)
 handle.targets=[slots[left].n,slots[right].n]
 const flecks=own(new T.InstancedMesh(own(new T.PlaneGeometry(1,1)),own(mat(0xffc65d,.22)),319));scene.add(flecks)
 const gold=Array.from({length:319},()=>[random(),random(),random()]),dummy=new T.Object3D()
 const waves=[-1,1].map(d=>{
 const m=new T.Mesh(own(new T.PlaneGeometry(1,1,31,7)),own(new T.ShaderMaterial({side:T.DoubleSide,transparent:true,depthWrite:false,
 vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'varying vec2 v;void main(){float g=fract(sin(dot(floor(v*vec2(75.,236.)),vec2(43.,75.)))*5191.);gl_FragColor=vec4(vec3(.013,.011,.012)+.061*g,1.-smoothstep(.41,.99,v.y+g*.23));}'})))
 scene.add(m);return m
 })
 const far=Array.from({length:11},()=>{const m=new T.Mesh(base,back);scene.add(m);m.scale.setScalar(.011);return m})
 let impact=false
 return(t,r,reduce)=>{
 const w=Math.min(1.73,r),b=reduce?1:clamp(t/1.8),out=1-(1-clamp((t-1.8)/.84))**3
 for(const k of [left,right]){
 const side=k===left?-1:1,{mesh,node}=slots[k]
 node.setPosition(w*.319*side,-.17,.27);mesh.position.copy(node.position);mesh.scale.setScalar(Math.min(.275,.285*w)/4.85);mesh.rotation.set(-.39,-.23*side,-.35*side)
 }
 middle.forEach(({mesh,node},i)=>{
 const f=i/middle.length,a=f*2*pi+2.4*b+3.3*b*b,v=(i+.5)/middle.length-.5
 node.setPosition((.042+.31*Math.cos(a)*(.98-.69*b)*w)*(1-out)+v*w*.51*out-.186*Math.sin(a)*Math.sin(pi*out),(.158+.295*Math.sin(a)*(.98-.63*b))*(1-out)-.23*out+.143*Math.cos(a)*Math.sin(pi*out),-.06)
 mesh.position.copy(node.position);mesh.scale.setScalar(Math.min(.12,w*.51/middle.length)/4.85);mesh.rotation.set(-.21,(1-out)*.59*Math.sin(a),(1-out)*a)
 })
 waves.forEach((m,k)=>{
 const attr=m.geometry.attributes.position,uv=m.geometry.attributes.uv
 for(let j=0;j<attr.count;j++){
 const u=uv.getX(j),v=uv.getY(j)
 attr.setXYZ(j,(k?1:-1)*w*(.035+.46*u+.16*out),-.409+.411*u*u+v*(.147+.082*Math.sin(u*19.+t*3)+.21*Math.sin(pi*u)*out),.069)
 }
 attr.needsUpdate=true
 })
 gold.forEach(([a,h,c],i)=>{
 const angle=a*2*pi+t*(1-c),rad=w*(.064+.41*h)
 dummy.position.set(Math.cos(angle)*rad,.133+Math.sin(angle)*rad*.64,-.11+.64*c)
 dummy.rotation.set(angle*3,angle*6,5*a);dummy.scale.set(.002+c*.009,.003+c*.011,.001);dummy.updateMatrix();flecks.setMatrixAt(i,dummy.matrix)
 })
 flecks.instanceMatrix.needsUpdate=true
 far.forEach((m,i)=>{let a=i*.571+t*.37;m.position.set(.042+.187*w*Math.cos(a),.125+.212*Math.sin(a),-.47);m.rotation.set(.63,a,a+.37)})
 if(!impact&&t>=1.89){tone(83,0,.5,true);tone(117,.2,.61);impact=true}
 }
}

const moonDrawLake=sky.slice(0,sky.indexOf('void main'))+`
uniform vec2 landing;
uniform float age;
void main(){
 vec2 p=(uv0-.5)*vec2(aspect,1.);
 float ripple=noise(p*vec2(18.,395.)+time*.44)*.66+noise(p*vec2(109.,953.)-time*.77)*.34;
 float water=1.-smoothstep(.002,.009,p.y);
 vec2 a=(p-landing)*vec2(1.,3.45);
 float radius=length(a);
 float ring=0.;
 for(int i=0;i<2;i++){
 float t=age-.134*float(i);
 if(t>=0.)ring+=exp(-abs(radius-.55*sqrt(t+.004))*162.)*exp(-1.45*t);
 }
 vec2 q=p;q.y=abs(q.y);q+=water*vec2((ripple-.5)*(.071+q.y*.32)+.025*ring,(ripple-.5)*.051);
 vec2 m=q-vec2(aspect*.227,.327);float r=length(m);
 float cloud=.55*noise(q*14.+time*.021)+.29*noise(q*37.)+.16*noise(q*118.);
 vec3 silver=vec3(.76,.866,1.);
 vec3 c=vec3(.009,.037,.091)+silver*.039/(r+.052)+vec3(.17,.23,.285)*cloud;
 c=mix(c,silver*(.65+.65*cloud),1.-smoothstep(.119,.123,r));
 for(int i=4;i>=0;i--){
 float j=float(i);float edge=-.034+.042*j+.17*abs(q.x)+.077*noise(vec2(q.x*7.,17.*j))+.014*noise(vec2(q.x*114.,j));
 c=mix(c,vec3(.006,.027,.039)+j*vec3(.022,.037,.053)+cloud*.054,1.-smoothstep(edge,edge+.004,q.y));
 }
 c+=silver*exp(-abs(q.y-.036)*30.)*(.09+.28*cloud);
 float beam=exp(-abs(q.x-aspect*.227)*17.);
 c=mix(c,c*.61+silver*(ring*(.46+ripple)+beam*pow(ripple,5.)*3.3),water);
 gl_FragColor=vec4(c,1.);
}`
function MoonDraw({scene,slots,p,own,U,tone,handle}){
 const index=p.winningIndex,chosen=slots[index]
 if(!chosen||p.winTileId!=null&&chosen.n!==p.winTileId)throw Error('MoonDraw tile')
 handle.targets=[index]
 slots.forEach(o=>o.mesh.visible=o===chosen)
 const {part}=gardenTools(scene,own,()=>0)
 const liftRig=new T.Group(),grip=new T.Group()
 grip.name='Grip';scene.add(liftRig);liftRig.add(grip)

 grip.add(chosen.mesh);chosen.mesh.scale.setScalar(.208/4.85);chosen.mesh.rotation.set(-.11,-.34,.245)
 const drop=part('ball',0xb1e3ff,0,0,.17,.006,.011,.006);drop.material.emissive.setHex(0x76a9d3)
 const rim=new T.PointLight(0xb6dcff,.12,.53);scene.add(rim)
 U.landing={value:new T.Vector2()};U.age={value:-1}
 let released=false,heard=false
 const impact=1.038
 return (t,aspect,reduce)=>{
 const span=Math.min(1.72,aspect),w=Math.min(1,span/.99)
 const wp=p.waterPoint||{x:-.044,y:-.228},dest=p.target||{x:.283,y:-.236}
 const x=wp.x*span+.049*w,y=wp.y+.156*w+.111*w*(1-Math.cos(pi*clamp(t/.65)))/2
 const u=clamp((t-1.5)/.83),s=u*u*(3-2*u)
 liftRig.scale.setScalar(w)
 liftRig.position.set(x-.38*s*w,y+.37*s*w,0)
 rim.position.set(x+.134*w,y-.114*w,.136)

 U.landing.value.set(wp.x*span,wp.y);U.age.value=t-impact
 drop.visible=t>.34&&t<impact
 drop.position.set(wp.x*span,y-.119*w-(.148*w)*clamp((t-.65)/(impact-.65))**2,.093)
 if(!heard&&t>=impact){tone(1090,wp.x,.12);tone(2174,wp.x,.44);heard=true}
 if(t>=1.5){
 if(!released){scene.add(chosen.mesh);released=true}
 const mesh=chosen.mesh
 mesh.position.set(x*(1-s)+dest.x*span*s,y*(1-s)+dest.y*s+(reduce?0:.09*Math.sin(pi*s)),.18*s)
 mesh.scale.setScalar(.208*w/4.85)
 mesh.rotation.set(-.11*(1-s),-.34*(1-s),.245*(1-s))
 }
 chosen.node.setPosition(t<1.5?x:chosen.mesh.position.x,t<1.5?y:chosen.mesh.position.y,0)
 }
}

const tileRoofs=sky.slice(0,sky.indexOf('void main'))+`
void main(){
 vec2 p=(uv0-.5)*vec2(aspect,1.);
 float vapour=.6*noise(p*8.+time*.09)+.3*noise(p*35.)+.1*noise(p*127.);
 vec2 d=p-vec2(aspect*.199,.34);
 float aperture=smoothstep(.05,.47,time);
 vec3 c=vec3(.009,.024,.057)+vapour*vec3(.084,.139,.23);
 c+=aperture*vec3(.63,.74,1.)*(exp(-length(d)*11.)+1.-smoothstep(.047,.049,length(d)))*(1.-.72*vapour);
 for(int i=0;i<4;i++){
 float f=float(i),ridge=.172+.13*noise(vec2(p.x*5.,f))+.07*vapour-.067*f;
 c=mix(c,vec3(.057,.096,.156)-f*vec3(.017,.028,.044),1.-smoothstep(ridge,ridge+.005,p.y));
 }
 if(p.y<-.063){
 float grain=noise(p*vec2(5.,359.)+noise(p*11.)*.58);
 float sheen=exp(-abs(p.x-.162+p.y*.23)*6.);
 float edge=smoothstep(-.42,-.073,p.y);
 c=mix(vec3(.014,.016,.019),vec3(.086,.073,.062),grain*.74);
 c+=vec3(.23,.32,.41)*sheen*edge*(.38+grain);
 c*=.77+.23*smoothstep(.0,.005,abs(fract((p.y+.014*p.x)*7.)-.5));
 }
 float cut=step(.022,abs(p.x-.067*aspect))*step(abs(p.x),.414*aspect);
 float shaft=exp(-abs(d.x-d.y*.69)*8.)*aperture;
 c+=cut*shaft*vec3(.44,.61,.85)*vapour;
 gl_FragColor=vec4(c,1.);
}`
function ShadowSets({scene,slots,own,p,tone,handle}){
 const {part,shadow}=gardenTools(scene,own,null)
 const groups=p.backAnchors
 if(!groups.length||!groups.every(g=>Number.isFinite(g.x)&&Number.isFinite(g.y)&&Number.isInteger(g.count)&&g.count>0&&g.count<=4))throw Error('backs')
 const people=groups.map((g,i)=>{
 const runner=new T.Group();scene.add(runner)
 // A swallow crosses the moonlit roofs.
 const path=new T.Shape()
 const profile=[[-49,-14],[-19,5],[-38,16],[-72,43],[-19,31],[5,14],[21,20],[35,15],[24,9],[42,-22],[69,-38],[26,-33],[3,-8],[-18,-4],[-42,-29],[-32,-9]]
 profile.forEach(([x,y],j)=>path[j?'lineTo':'moveTo'](x*.001,y*.001));path.closePath()
 const cut=new T.Mesh(own(new T.ShapeGeometry(path)),own(new T.MeshBasicMaterial({color:0x040812})))
 runner.add(cut)
 
 const lamp=new T.PointLight(0xa8cfff,0,.26);scene.add(lamp)
 return {runner,lamp,landed:false,sh:shadow()}
 })
 handle.targets=groups.map(g=>g.count)
 for(let i=-1;i<=1;i++){
 const x=i*.646
 part('box',0x060913,x,-.027,-.231,.66,.078,.05)
 for(const d of [-1,1])part('box',0x0b1221,x+d*.16,.051,-.228,.364,.023,.057,-.29*d)
 for(let j=-9;j<=9;j++)part('trunk',0x111c2d,x+j*.034,.066-Math.abs(j)*.009,-.182,.004,.058,.006,-.025*j)
 }
 for(const x of [-.77,.117,.77])part('box',0x09080c,x,.242,-.095,.042,.68,.052)
 const bounce=own(new T.ShaderMaterial({transparent:true,depthWrite:false,vertexShader:"varying vec3 local;void main(){local=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",fragmentShader:"varying vec3 local;void main(){float v=smoothstep(-2.4,2.4,local.y);gl_FragColor=vec4(.49,.39,.27,v*v*.24);}"}))
 const reflections=slots.map(()=>{const m=new T.Mesh(body,bounce);scene.add(m);return m})
 const rims=groups.map(()=>own(new T.ShaderMaterial({uniforms:{power:{value:0}},transparent:true,depthWrite:false,blending:T.AdditiveBlending,vertexShader:"varying vec3 N; void main(){N=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",fragmentShader:"varying vec3 N;uniform float power;void main(){float a=pow(1.-abs(normalize(N).z),2.);gl_FragColor=vec4(.68,.84,1.,power*a);}"})))
 let idx=0
 for(const [i,g] of groups.entries())for(let j=0;j<g.count;j++){
 const edge=new T.Mesh(body,rims[i]);edge.scale.setScalar(1.014);edge.position.z=.325;slots[idx++].mesh.add(edge)
 }
 const silver=own(mat(0xcabab0,.29)),shale=own(mat(0x8f7d60,.34))
 const moonKey=new T.DirectionalLight(0xb6dfff,2.6);moonKey.position.set(.5,.91,-.51);scene.add(moonKey)
 for(const m of [silver,shale]){
 m.onBeforeCompile=shader=>{
 shader.vertexShader='varying vec3 castP;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ncastP=position;')
 shader.fragmentShader='varying vec3 castP;\n'+shader.fragmentShader.replace('#include <opaque_fragment>', `
 float height=smoothstep(-2.44,2.44,castP.y);
 float border=pow(1.-abs(normal.z),2.);
 outgoingLight*=.39+.39*height;
 outgoingLight+=vec3(.35,.51,.69)*(border*.46+pow(height,12.)*.32);
 #include <opaque_fragment>`)
 }
 }
 slots.forEach(({mesh})=>{mesh.children[0].material=silver;mesh.children[1].material=shale})
 return(t,r,reduce)=>{
 let k=0
 groups.forEach(({x,y,count},i)=>{
 const {runner,lamp,sh}=people[i],w=Math.min(r,1.7),u=Math.min(.172,w*.103),b=reduce?1:clamp((t-.24-.17*i)/.69)
 const rebound=Math.sin(pi*clamp((t-.93-.17*i)/.21))
 runner.position.set(x*w+(b-1)*.54,reduce?.138:-.055+1.36*b*(1-b)-.028*rebound,-.38)
 runner.rotation.z=reduce?0:.38-.73*b;runner.scale.y=1-.33*rebound;
 const q=clamp((t-.93-.17*i)/.26),px=x*w*(1.265-.265*q)
 rims[i].uniforms.power.value=(.55*q+.4*Math.sin(pi*q))*clamp((2.04-t)*3.3)
 lamp.position.set(px,y+u*.58,-y+.076);lamp.intensity=.086*Math.sin(pi*q)+.017*clamp((1.94-t)*3)*q
 sh.position.set(px,y-u*.53,-.061);sh.scale.set(u*count*.69,u*.19,1)
 for(let j=0;j<count;j++){
 const {mesh,node}=slots[k++]
 node.setPosition(px+(j-(count-1)*.5)*u*.84,y,-y);mesh.position.copy(node.position);mesh.rotation.set(-.29,pi-x*1.26,0);mesh.scale.setScalar(u/4.85)
 const reflected=reflections[k-1];reflected.position.set(mesh.position.x,y-u*.87,-.033)
 reflected.rotation.set(.21,mesh.rotation.y,0);reflected.scale.set(u/4.85,u*.76/4.85,u/4.85)
 }
 if(q>0&&!people[i].landed){tone(376+i*21,2*x,.117,true);tone(133+i*11,2*x,.24);people[i].landed=true}
 })
 }
}

const estuary=sky.slice(0,sky.indexOf('void main'))+`
void main(){
 vec2 p=(uv0-.5)*vec2(aspect,1.);
 float shore=.015;
 float depth=max(0.,shore-p.y);
 vec2 wind=vec2(.036*time,-.014*time);
 vec2 v=vec2(p.x,log(1.+depth*5.)*.49);
 float swell=noise(v*vec2(3.8,14.)-wind);
 float rip=noise(v*vec2(13.,93.)+wind*4.+swell*2.1);
 float chop=noise(v*vec2(36.,192.)+rip*.58-wind*9.);
 vec2 q=vec2(p.x,shore+abs(p.y-shore));
 q+=smoothstep(.0,.075,depth)*vec2((rip-.5)*.053,(swell-.5)*.06+(chop-.5)*.025);
 vec2 sun=q-vec2(.238*aspect,.222);
 float clouds=.62*noise(q*vec2(3.,8.)-wind)+.29*noise(q*vec2(8.,22.)-wind)+.09*noise(q*65.);
 vec3 c=mix(vec3(.98,.734,.496),vec3(.326,.476,.614),smoothstep(.05,.62,q.y));
 c+=vec3(.21,.164,.097)*smoothstep(.44,.79,clouds);
 c+=vec3(1.,.62,.29)*(.57*exp(-length(sun)*7.)+1.-smoothstep(.031,.034,length(sun)));
 for(int j=0;j<5;j++){
  float i=float(j),x=q.x+49.*i;
  float ridge=shore+(.044+.17*noise(vec2(x*2.,i))+.074*noise(vec2(x*5.,i))+.026*noise(vec2(x*21.,i))+.009*noise(vec2(x*92.,i)))*(1.-.196*i);
  float haze=1.-smoothstep(0.,.12,ridge-q.y);
  vec3 land=mix(vec3(.72,.58,.5),vec3(.113,.194,.193),i*.25);
  c=mix(c,land+.094*(1.-haze)+.027*clouds,1.-smoothstep(ridge,ridge+.004,q.y));
 }
 if(depth>0.){
  vec3 deep=mix(vec3(.29,.38,.4),vec3(.079,.158,.172),smoothstep(.01,.38,depth));
  c=mix(c,deep,.37+.43*depth)*(.89+.13*rip+.056*chop);
  c+=vec3(.97,.58,.24)*exp(-abs(sun.x+.076*(swell-.5))*11.)*(.16+.69*smoothstep(.41,.84,rip+.12*chop));
 }
 gl_FragColor=vec4(c,1.);
}`
const dawnTide=sky.slice(0,sky.indexOf('void main'))+`
float heightAt(float x){return .053*sin(8.*x+4.2*time)+.028*sin(14.*x+5.7*time);}
void main(){
 vec2 p=(uv0-.5)*vec2(aspect,1.);
 float f=.63*noise(p*8.)+.29*noise(p*18.)+.08*noise(p*79.);
 vec2 sun=p-vec2(.31*aspect,.293);
 vec3 c=mix(vec3(.49,.354,.317),vec3(1.,.86,.69),f);
 c+=vec3(1.,.72,.391)*exp(-length(sun)*5.);
 for(int i=0;i<3;i++){
 float j=float(i),ridge=.121+.13*noise(vec2(p.x*6.,j))-.04*j+.067*f;
 c=mix(c,vec3(.57,.423,.298)-j*.1,.7*(1.-smoothstep(ridge,ridge+.024,p.y)));
 }
 float wave=heightAt(p.x);
 if(p.y<.048+wave*.46){
 float q=noise(vec2(p.x*21.+time,p.y*179.+wave*25.));
 c=vec3(.023,.171,.188)*(.49+q)+vec3(.932,.791,.576)*pow(q,4.);
 c+=vec3(.98,.74,.531)*exp(-abs(sun.x)*12.)*q;
 c+=vec3(.88,.77,.61)*exp(-abs(p.y-.039-wave*.46)*87.)*q;
 }
 if(p.y<-.278-.203*abs(p.x))c=vec3(.206,.106,.066)*(.6+noise(p*vec2(24.,139.)));
 gl_FragColor=vec4(c,1.);
}`
function ImmortalTide({scene,slots,own,p,tone,handle}){
 const {part}=gardenTools(scene,own,null)
 const actors=p.flowerPairs
 if(!actors?.length||actors.length!==slots.length||actors.some(({slot,flower,role})=>slots[slot]?.n!==flower||flower<34||flower>41||!role))throw Error('flowers')
 const pairs=actors.map(({slot,role},i)=>{
 const figure=new T.Group();figure.name=role;scene.add(figure)
 const silk=[0xe7cfa8,0x967355,0x96594e,0xb79371][i%4]
 for(let j=0;j<7;j++){
 const a=2*pi*j/7
 part('ball',silk,.036*Math.cos(a),.063+.036*Math.sin(a),0,.039,.019,.012,a,figure)
 }
 const sash=part('ball',0xffcf75,0,.063,.014,.023,.023,.014,0,figure)
 const foam=Array.from({length:15},()=>part('ball',0xf9e8ca,0,0,0,.004,.005,.003))
 return {slot,figure,foam,sash}
 })
 handle.targets=actors.map(a=>a.slot)
 const key=new T.PointLight(0xffc87d,.35,1.4);scene.add(key);key.position.set(-.41,.21,.27)
 let struck=false
 return(t,r,reduce)=>{
 const w=Math.min(r,1.76),s=Math.min(.317,w*.97/pairs.length)
 pairs.forEach(({slot,figure,sash,foam},i)=>{
 const {mesh,node}=slots[slot],f=(i+.5)/pairs.length,x=w*(f-.5)*.83,h=s*(1.37-.89*f)
 const wave=.053*Math.sin(8*x+4.2*t)+.028*Math.sin(14*x+5.7*t)
 const start=.43+1.46*(1-f),reveal=clamp((t-start)*3)
 const base=-.166+.16*f+wave
 node.setPosition(x,base+h*(reveal-.5),.167-.432*f)
 mesh.visible=reveal>.23;mesh.position.copy(node.position);mesh.scale.setScalar(h/4.85);mesh.rotation.set(-.23,-.21,.17+.07*Math.cos(8*x+t*4.2))
 figure.position.set(x,-.154+.16*f+.36*wave+h*reveal,node.position.z-.114);figure.scale.setScalar(1.16-.67*f)
 sash.rotation.z=.15+.261*Math.sin(8*x+4.2*(t-.12))
 foam.forEach((m,j)=>{
 const u=clamp((t-start-.059*(j%4))/.48)
 m.position.set(x+Math.cos(j*2.7)*h*(.39+.56*u),base+.356*u*(1-u),node.position.z+.128);m.scale.setScalar(.009*Math.sin(pi*u))
 })
 if(!i&&reveal>.62&&!struck){tone(1168,-.64,.413);struck=true}
 })
 }
}

const harbour=sky.slice(0,sky.indexOf('void main'))+`
uniform float reach;
void main(){
 vec2 p=(uv0-.5)*vec2(aspect,1.);
 float lake=step(p.y,.029),wake=noise(p*vec2(32,512)+time*.61);
 vec2 q=p;q.y=abs(p.y-.029)+.029;q+=lake*(wake-.5)*vec2(.052,.024);
 vec3 c=vec3(.015,.035,.091)+vec3(.141,.215,.327)*exp(-abs(q.y-.041)*6.);
 float x=floor(q.x*25.),height=.042+.127*h(vec2(x,2.))+.075*abs(q.x);
 if(q.y<height){
 c=vec3(.027,.042,.082);
 vec2 pane=q*vec2(91.,106.);
 c+=vec3(.471,.688,.884)*step(.56,h(floor(pane)))*step(.31,fract(pane.x))*step(.56,fract(pane.y));
 }
 for(int i=0;i<9;i++){
 float k=float(i),f=k/8.,lit=smoothstep(.135*k,.135*k+.29,time);
 float dx=q.x-(f-.5)*reach*.804;
 float y=.164+.207*sin(f*2.81);
 c+=vec3(1.,.338,.113)*lit*exp(-length(vec2(dx,q.y-y))*19.)*.67;
 c+=vec3(.981,.401,.096)*lake*lit*pow(wake,3.)*exp(-abs(dx)*44.);
 }
 c*=mix(1.,.31+.57*wake,lake);
 if(p.y<-.217)c=vec3(.127,.062,.047)*(.71+wake);
 gl_FragColor=vec4(c,1.);
}`
function HarbourLotus({scene,own,slots,p,tone,handle,U,random}){
 const {part,sliver,shadow}=gardenTools(scene,own,random),hero=p.winningIndex
 if(!slots[hero]||slots[hero].n!==p.winTileId)throw Error('Harbour hero')
 const g=sliver(),colors=[0xf16876,0xffbd87].map(c=>own(mat(c,.37)))
 const lamps=Array.from({length:9},(_,i)=>{
 const group=new T.Group();scene.add(group)
 const bulb=part('ball',0xff9633,0,.012,0,.021,.024,.021,0,group)
 bulb.material=own(mat(0xff9633,.22))
 const petals=Array.from({length:15},(_,j)=>{const m=new T.Mesh(g,colors[j%2]);group.add(m);return m})
 return {group,bulb,petals,heard:false}
 })
 const boat=new T.Group();scene.add(boat)
 part('ball',0x17101a,0,0,0,.107,.015,.024,0,boat)
 part('box',0x39211a,0,.026,0,.112,.038,.029,0,boat)
 for(let i=0;i<6;i++)part('box',0xffbd62,(i-2.5)*.018,.026,.016,.011,.026,.011,0,boat)
 const bulb=new T.PointLight(0xffac44,.067,.42);scene.add(bulb)
 const flakes=Array.from({length:48},(_,i)=>part('ball',0xffdc71,0,0,.21,.003,.003,.002))
 flakes[0].material.emissive.setHex(0xffbd41)
 const sides=slots.filter((_,k)=>k!==hero),bounds=slots.map(shadow)
 U.reach={value:1};handle.targets=[hero]
 let hit=false,horn=false
 return(t,r,reduce)=>{
 const w=Math.min(1.78,r),s=Math.min(.191,w*.96/(slots.length+1))
 U.reach.value=w;boat.position.set(w*(.39-.107*t),.003,-.51)
 lamps.forEach(({group,bulb,petals},i)=>{
 const f=i/8,l=clamp((t-i*.135)/.391)
 group.position.set((f-.5)*w*.804,.164+.207*Math.sin(f*2.81),-.36)
 group.scale.setScalar(Math.min(1,w*.597)*(.41+.59*l));bulb.material.emissive.setRGB(.817*l,.471*l,.131*l)
 petals.forEach((m,j)=>{
 const a=(j-7)*.19*(.12+.88*l)
 m.rotation.set(-.42*Math.sin(j),.41*Math.cos(j),-a)
 m.position.set(.044*Math.sin(a),.043*Math.cos(a),.019*Math.cos(3*j))
 m.scale.set(.018,.039,.008)
 })
 if(!lamps[i].heard&&t>=i*.135){tone(770+i*53,1.4*(f-.5),.084);lamps[i].heard=true}
 })
 const flight=clamp((t-1.44)/.56),fall=clamp((t-2)/.363)
 bulb.position.set((1-flight)*w*.402,.164+.207*Math.sin((1-flight*.5)*2.81)-.582*fall,.319)
 flakes.forEach((m,j)=>{
 const a=clamp((t-2-(j%11)*.016)/.36)
 m.visible=a>0&&a<1;m.position.set(.051*Math.sin(j*3.37)*(1-a),.351-.548*a,.331)
 })
 slots.forEach((o,k)=>{
 const h=k===hero,i=sides.indexOf(o),side=i<Math.ceil(sides.length/2)?-1:1
 const x=h?0:(i-Math.ceil(sides.length/2)+.5+side*.933)*s*.817
 const lift=clamp((t-2.36)/.187),y=h?-.249:-.196-.05*Math.abs(x)
 o.node.setPosition(x,y,h?.183+.18*s*.74*lift:0);o.mesh.position.copy(o.node.position);o.mesh.scale.setScalar(s*(h?1.32+.052*lift:1)/4.85)
 o.mesh.rotation.set(-.127,-x*.4,0);bounds[k].position.set(x,y-s*(h?.68:.53),-.17);bounds[k].scale.set(.76*s,.105*s,1)
 })
 if(!horn){tone(142,.57,.65);horn=true}
 if(!hit&&t>=2.36){tone(437,0,.167,true);hit=true}
 }
}

const silverPool=sky.slice(0,sky.indexOf('void main'))+`
uniform vec2 hookPoint;
uniform float dropAge;
void main(){
 vec2 p=(uv0-.5)*vec2(aspect,1.);
 float wave=noise(p*vec2(49.,594.)+time*.67);
 float pool=step(p.y,-.045);
 vec2 q=p;q.y=abs(p.y+.045)-.045;q+=pool*(wave-.5)*vec2(.047,.018);
 float moon=length(q-vec2(aspect*.189,.217));
 vec3 c=vec3(.024,.058,.123)+vec3(.157,.181,.227)*noise(q*9.);
 c+=vec3(1.,.827,.572)*(.036/(moon+.05)+1.-smoothstep(.091,.093,moon));
 for(int i=0;i<4;i++){
 float f=float(i),edge=.051+.237*abs(q.x)+.089*noise(vec2(q.x*7.,f))-.044*f;
 c=mix(c,vec3(.115,.164,.217)-f*.032,1.-smoothstep(edge,edge+.005,q.y));
 }
 c*=mix(1.,.31+.69*wave,pool);
 vec2 delta=(p-hookPoint)*vec2(1.,3.);
 if(dropAge>0.)c+=vec3(.94,.89,.66)*exp(-abs(length(delta)-dropAge*.53)*173.-dropAge*3.);
 gl_FragColor=vec4(c,1.);
}`
function GoldenHook({scene,slots,own,p,tone,handle,U}){
 const {part,shadow}=gardenTools(scene,own,null)
 if(slots.length!==1||slots[0].n!==p.focusTile||!p.waterPoint)throw Error('focusTile')
 const hook=new T.Group();scene.add(hook)
 const curve=new T.CatmullRomCurve3([[0,0,0],[0,-.168,0],[-.035,-.227,0],[-.103,-.224,0],[-.139,-.189,0],[-.131,-.119,0]].map(v=>new T.Vector3(...v)))
 const wire=new T.Mesh(own(new T.TubeGeometry(curve,51,.008,9,false)),own(new T.MeshStandardMaterial({color:0xda9d45,metalness:.56,roughness:.186})));hook.add(wire)
 const eye=new T.Mesh(own(new T.TorusGeometry(.015,.004,8,24)),wire.material);hook.add(eye)
 part('trunk',0xf5ca62,-.126,-.121,0,.009,.041,.009,-.41,hook)
 const thread=part('box',0xddc999,0,0,0,.001,.45,.001),silk=part('box',0xbddeff,0,0,0,.001,.08,.001)
 const drop=part('ball',0xffedca,0,0,0,.009,.013,.009)
 drop.material.emissive.setHex(0xffdb91)
 const flash=new T.PointLight(0xffcf78,.038,.57);scene.add(flash)
 const deck=Array.from({length:9},(_,i)=>part('trunk',i%2?0x483318:0x60471e,0,-.311-.025*i,.039,.032,.93,.021,pi*.54))
 const pad=shadow(),{mesh,node}=slots[0]
 U.hookPoint={value:new T.Vector2()};U.dropAge={value:0}
 handle.targets=[p.focusTile]
 const flags=new Set()
 return(t,r,reduce)=>{
 const w=Math.min(1.71,r),x=p.waterPoint.x*w,y=p.waterPoint.y,lift=.119*clamp((t-.31)/.55)
 const swing=reduce?0:.079*Math.sin(t*8)*Math.exp(-t*.53)
 U.hookPoint.value.set(x,y);U.dropAge.value=t-1.493
 hook.position.set(x+.071,y+.233+lift,0);hook.rotation.z=swing
 const tip=hook.localToWorld(new T.Vector3(-.071,-.233,0))
 thread.position.set(hook.position.x,hook.position.y+.225,0)
 silk.position.set(tip.x,(tip.y+y)*.5,0);silk.scale.y=Math.max(.0001,tip.y-y);silk.visible=tip.y-y<.071
 const d=clamp((t-1.2)/.293),run=clamp((t-1.493)/.36),h=Math.min(.292,w*.357),px=-w*.168
 drop.position.set(tip.x*(1-d)+x*d+(px-x)*run,tip.y+(y-tip.y)*d*d-.148*run,.146);drop.visible=t>1.176&&run<1
 flash.position.copy(drop.position);flash.position.z=.213;flash.position.y+=h*clamp((t-1.853)/.405)
 node.setPosition(px,-.29+h*.5,.132);mesh.position.copy(node.position);mesh.scale.setScalar(h/4.85);mesh.rotation.set(-.06,.269,0)
 pad.position.set(px,-.294,.097);pad.scale.set(h*.77,h*.119,1)
 deck.forEach(m=>{m.position.x=px-.064;m.scale.y=.51*w})
 for(const [at,f,pan] of [[.33,1380,.89],[.71,602,.48],[1.493,927,.42],[1.853,241,-.41]])if(t>=at&&!flags.has(at)){tone(f,pan,.143,at>1.8);flags.add(at)}
 }
}

const cloudburst=sky.slice(0,sky.indexOf('void main'))+`
uniform vec2 impact;
uniform float stormPower;
uniform float age;
void main(){
 vec2 p=(uv0-.5)*vec2(aspect,1.);
 float water=step(p.y,-.114);
 float wave=noise(p*vec2(68.,421.)+time*.64);
 vec2 q=p;q.y=abs(p.y+.114)-.114;
 q+=water*vec2(.05,.02)*(wave-.5);
 vec2 d=q-impact;
 float vapour=noise(q*5.+time*.31)*.53+noise(q*19.+time*.13)*.29+noise(q*78.)*.18;
 vec3 c=vec3(.018,.024,.076)+vapour*vec3(.083,.114,.27);
 float glare=exp(-abs(d.x)*5.)*exp(-abs(q.y-.199)*2.1)*stormPower;
 c+=vec3(.49,.381,.78)*glare*(vapour+.24);
 c*=mix(1.,.38+.57*wave,water);
 if(age>.33){
 float radius=length((p-impact)*vec2(1.,2.81));
 c+=vec3(.69,.521,.94)*exp(-abs(radius-(age-.33)*.62)*74.-radius*2.)*water;
 }
 gl_FragColor=vec4(c,1.);
}`
function StormPeaks({scene,slots,own,random,p,tone,handle,U}){
 if(!p.impact||!slots[p.winningIndex]||slots[p.winningIndex].n!==p.winTileId)throw Error('storm target')
 const power=clamp(p.intensity??.74),mountains=new T.Group();scene.add(mountains)
 const rocks=own(new T.InstancedMesh(base,own(mat(0x555d73,.43)),575)),pose=new T.Object3D()
 mountains.add(rocks)
 let n=0
 for(let k=0;k<5;k++){
 const x=(k-2)*.368,h=[.312,.41,.168,.46,.34][k]
 for(let j=0;j<115;j++){
 const f=Math.floor(j/11)/11,u=(j%11-5)/10
 pose.position.set(x+.419*u*(1-f)+.032*Math.sin(f*13+k),-.159+h*f+.017*random(),-.37+.012*random()-.07*random())
 pose.rotation.set(.23,.12*random(),.11*Math.sin(7*j)+u*.23)
 pose.scale.setScalar(.0147*(1-f*.59));pose.updateMatrix();rocks.setMatrixAt(n,pose.matrix)
 rocks.setColorAt(n++,new T.Color().setScalar(.39+.61*random()))
 }}
 const hit=new T.Vector3(p.impact.x,p.impact.y,-.22),bolts=[]
 function bolt(a,b,segments,start,radius){
 const line=[]
 for(let i=0;i<=segments;i++){
 const f=i/segments,d=a.clone().lerp(b,f);d.x+=(random()-.5)*.124*Math.sin(pi*f);line.push(d)
 }
 const mat=own(new T.MeshBasicMaterial({color:radius>.002?0xefe8ff:0x927eff,transparent:true,depthWrite:false}))
 const paths=[]
 for(let i=0;i<segments;i++){
 const s=line[i],e=line[i+1],length=s.distanceTo(e)
 const m=new T.Mesh(own(new T.PlaneGeometry(radius*2,length+.003)),mat)
 m.position.copy(s).lerp(e,.5);m.rotation.z=-Math.atan2(e.x-s.x,e.y-s.y);scene.add(m)
 paths.push({m,length})
 }
 const total=paths.reduce((s,v)=>s+v.length,0)
 let d=0
 for(const o of paths){d+=o.length;bolts.push({...o,start:start+.136*d/total})}
 return line
 }
 const main=bolt(new T.Vector3(-.079,.521,-.22),hit,22,0,.0031)
 for(let i=0;i<7;i++)bolt(main[4+i*2],new T.Vector3((i%2?1:-1)*(.2+.44*random()),-.063+.219*random(),-.22),14,.056+.012*i,.0012)
 U.impact={value:new T.Vector2(hit.x,hit.y)};U.stormPower={value:0};U.age={value:0}
 const lamp=new T.PointLight(0x877dff,0,1.34);scene.add(lamp);lamp.position.set(hit.x,.193,.253)
 const {shadow}=gardenTools(scene,own,random),pads=slots.map(shadow)
 let thunder=false,knock=false;handle.targets=[p.winningIndex]
 return (t,r,reduce)=>{
 const w=Math.min(1.78,r),age=t-.7
 mountains.scale.x=w/1.78;mountains.position.x=reduce?0:.007*power*Math.sin(age*41)*Math.exp(-Math.abs(age)*9)
 const charge=clamp(t/.7)*Math.exp(-Math.max(0,age)*4)
 U.age.value=age;U.stormPower.value=power*(reduce?.19+.13*Math.sin(t):charge)
 lamp.intensity=power*(reduce?.067:charge*.569)
 for(const {m,start} of bolts){
 m.visible=!reduce&&age>=start&&age<.72
 m.material.opacity=power*Math.exp(-Math.max(0,age-.203)*6.)
 }
 const s=Math.min(.201,w*.997/slots.length)
 slots.forEach(({node,mesh,n},i)=>{
 const f=(i+.5)/slots.length-.5,hero=i===p.winningIndex
 const tilt=!reduce&&n>=9&&n<18?.281*Math.sin(pi*clamp((age-.493)/.277)):0
 const rot=hero?-.31:-.94+tilt
 node.setPosition(f*w*.831,-.307+.031*Math.cos(i*7)+s*.5*(Math.cos(rot)-.59),.129+.121*Math.sin(i*6.7))
 mesh.position.copy(node.position);mesh.rotation.set(rot,-f*.53,.32*Math.sin(i*5));mesh.scale.setScalar(s/4.85)
 pads[i].position.set(node.position.x,-.349+.031*Math.cos(i*7),-.117);pads[i].scale.set(.83*s,.31*s,1)
 })
 if(age>=.18&&!thunder){tone(77,0,1.18);tone(146,0,.25,true);thunder=true}
 if(age>=.77&&!knock){tone(423,.13,.201,true);knock=true}
 }
}

const xiguanSun=sky.slice(0,sky.indexOf('void main'))+`
void main(){
 vec2 p=(uv0-.5)*vec2(aspect,1.);
 float grain=noise(p*vec2(41.,8.))*.72+noise(p*vec2(78.,172.))*.28;
 vec3 c=vec3(.174,.077,.042)*(.52+grain);
 if(p.x>.092&&p.y>-.052&&p.y<.456){
 vec2 win=p-vec2(.125,.17);
 float mullion=step(.081,fract(win.x*4.78))*step(.064,fract(win.y*4.72));
 vec3 alley=mix(vec3(.662,.681,.483),vec3(.932,.856,.649),grain);
 if(p.y>.17){
  vec2 tile=win*11.;
  vec2 grid=abs(fract(tile)-.5);
  float d=grid.x+grid.y;
  alley=mix(vec3(.118,.291,.176),vec3(.947,.582,.143),step(.31,d));
  if(d<.17)alley=vec3(.718,.144,.042);
  if(abs(d-.31)<.034)alley*=.21;
 }
 c=mix(c,alley,mullion);
 }
 if(p.y<-.128)c=vec3(.159,.063,.029)*(.66+noise(p*vec2(7.,219.)));
 c+=vec3(.53,.326,.138)*exp(-abs(p.x-p.y*.71-.27)*5.)*smoothstep(0.,.47,time);
 gl_FragColor=vec4(c,1.);
}`
function TeaOpening({scene,slots,own,random,p,tone,handle}){
 if(slots.length!==1||!p.dealerAnchor||!p.target)throw Error('dealerAnchor')
 const {part,shadow}=gardenTools(scene,own,random)
 for(let i=0;i<5;i++){
 const x=-.28+i*.139
 part('box',0x41291e,x,.106,-.489,.094,.227,.036)
 for(let j=0;j<4;j++)part('box',0x945a30,x,.042+j*.037,-.451,.084,.006,.021)
 }
 part('box',0x461d0d,0,-.249,-.037,1.271,.249,.13)
 part('box',0x295043,0,-.226,.041,1.194,.17,.013)
 part('box',0x27120d,0,-.395,-.037,1.418,.049,.14)

 const kettle=part('ball',0xab6433,.47,-.133,.041,.071,.066,.047)
 kettle.material.metalness=.57;kettle.material.roughness=.271
 part('trunk',0xba7441,.411,-.113,.036,.021,.111,.017,.76)
 part('ball',0xc6874e,.47,-.077,.054,.052,.014,.036)
 part('ball',0x59311e,.47,-.061,.068,.014,.013,.012)
 const steam=Array.from({length:29},()=>part('ball',0xffe8cb,.47,0,.057,.013,.031,.009))
 Object.assign(steam[0].material,{transparent:true,opacity:.09,depthWrite:false})
 const {mesh,node}=slots[0],pad=shadow(),touch=shadow(),warm=new T.PointLight(0xffbf69,.173,.73);scene.add(warm)
 warm.position.set(.359,.043,.31);handle.targets=[p.target]
 let sound=false
 return(t,r,reduce)=>{
 const w=Math.min(1,r/(4/3)),start=p.dealerAnchor,end=p.target,u=clamp((t-.47)/.92),push=u*u*(3-2*u),loose=clamp((t-1.38)/.24)
 const x=(start.x+(end.x-start.x)*push)*w,y=start.y+(end.y-start.y)*push
 node.setPosition(x,y,.188);mesh.position.copy(node.position);mesh.rotation.set(-.61,.045*(1-push),.09*(1-push));mesh.scale.setScalar(.143*w/4.85)

 pad.position.set(x,y-.049,.091);pad.scale.set(.089*w,.028,1)
 touch.position.set(x-.063*w,y+.012,.169);touch.scale.set(.086*w*(1-loose),.043*(1-loose),1)
 steam.forEach((m,j)=>{const a=(j/29+t*.49)%1;m.position.set(.39+.026*Math.sin(6*a+t)+.029*a,-.073+.28*a,.065);m.scale.x=.004+.031*a})
 if(!sound&&t>=1.34){tone(482,0,.189,true);sound=true}
 }
}

const marketHall=sky.slice(0,sky.indexOf('void main'))+`
void main(){
 vec2 p=(uv0-.5)*vec2(aspect,1.);
 float grain=.71*noise(p*vec2(43.,6.))+.29*noise(p*vec2(178.,49.));
 vec3 c=vec3(.17,.074,.038)*(.33+grain);
 if(p.x<-.075&&p.y>-.041&&p.y<.431){
 float bar=step(.091,fract(p.x*6.3))*step(.041,fract(p.y*3.54));
 vec3 glass=mix(vec3(.623,.613,.459),vec3(.911,.847,.619),grain);
 if(p.y>.253){
 vec2 v=abs(fract(p*vec2(12.6,12.8))-.5);
 glass=mix(vec3(.708,.189,.041),vec3(.185,.364,.117),step(.22,v.x+v.y));
 if(v.x+v.y>.41)glass=vec3(.917,.61,.153);
 }
 c=mix(c,glass,bar);
 }
 if(p.y<-.071){
 vec2 board=p*vec2(8.,15.);
 c=vec3(.243,.133,.079)*(.57+grain)*(.66+.34*step(.047,fract(board.y)));
 }
 float sun=exp(-abs(p.x+.369+p.y*.461+.041*sin(time*.785398))*6.);
 c+=sun*vec3(.481,.296,.116);
 gl_FragColor=vec4(c,1.);
}`
function TeaLobby({scene,slots,own,random,p,handle}){
 const {part}=gardenTools(scene,own,random)
 const fan=new T.Group(),shaft=new T.Group();shaft.add(fan);scene.add(shaft)
 shaft.position.set(-.276,.351,-.15);shaft.rotation.x=1.34
 part('box',0x683922,-.276,.464,-.161,.011,.219,.01)
 part('ball',0x926133,-.276,.341,-.085,.053,.024,.032)
 for(let j=0;j<4;j++){
 const a=j*pi/2
 part('ball',0x6b4529,.118*Math.cos(a),.118*Math.sin(a),0,.127,.029,.018,a,fan)
 }
 for(let i=0;i<5;i++)part('box',0x472312,.391,.212-i*.111,-.397,.518,.017,.057)
 for(let j=0;j<27;j++){
 const y=.254-Math.floor(j/7)*.111,x=.162+(j%7)*.074
 part('trunk',j%3?0x936a3d:0xa68461,x,y,-.347,.033,.064,.03)
 part('ball',0x684124,x,y+.029,-.32,.027,.009,.024)
 }
 for(let d of [-1,1]){
 part('ball',0xe87821,d*.083,.311,-.171,.042,.058,.039).material.emissive.setHex(0x782604)
 part('trunk',0x401e0c,d*.083,.234,-.173,.007,.043,.007)
 }

 const chairs=[]
 for(let i=0;i<4;i++){
 const x=i%2?.018:-.493,y=i<2?-.117:-.369,z=i<2?-.091:.322
 for(let d of [-1,1])chairs.push(part('box',0x4a200e,x+d*.107,y,z,.021,.203,.022))
 chairs.push(part('ball',0x5d2e14,x,y+.078,z,.144,.022,.019))
 }
 part('ball',0x582e16,-.236,-.245,.009,.411,.142,.044)
 part('ball',0x1e4537,-.236,-.224,.061,.339,.098,.031)
 for(let i=0;i<10;i++){
 const m=new T.Mesh(base,back);m.position.set(-.417+i*.039,-.194,.118);m.rotation.x=.26;m.scale.setScalar(.0097);scene.add(m)
 }
 for(let i=0;i<3;i++)part('trunk',0xae743d,.449,-.246+i*.058,.11,.168,.052,.101)
 const cups=[]
 for(let i=0;i<3;i++){
 const cup=part('trunk',0xe9d9b7,.278+.084*i,-.329,.241,.034,.067,.033,pi)
 cups.push(cup)
 }
 const vents=[.437,-.541].map(x=>Array.from({length:21},(_,j)=>{
 const m=part('ball',0xffefe4,x,-.068,.257,.017,.031,.009)
 m.material=own(m.material.clone());Object.assign(m.material,{transparent:true,opacity:0,depthWrite:false})
 return m
 }))
 handle.targets=[]
 return(t,r,reduce)=>{
 const phase=t*pi/4
 fan.rotation.z=reduce?0:phase*3
 vents.forEach((vent,i)=>vent.forEach((m,j)=>{
 const f=(t/4+i*.5+j/vent.length)%1
 m.position.y=-.101+.318*f;m.position.x=(i?-.541:.427)+.032*Math.sin(2*pi*f)+.017*Math.cos(phase)
 m.scale.x=.011+.037*f;m.material.opacity=.143*Math.sin(pi*f)**2
 }))
 cups[0].material.emissive.setRGB(.092,.04,.013).multiplyScalar(.5+.5*Math.sin(phase))
 }
}

// Surface lighting in world-space, registered to the five pagodas, drops, flags and lanterns.
const pagodaLine=sky.replace('vec2 roof=vec2(q.x-aspect*.33,q.y+.175);',`
 float tower=clamp(floor(q.x/.31+.5),-2.,2.);
 float scaleY=1.86+tower*.23;
 float relay=smoothstep(.0,.14,time-.2-(2.-tower)*.275);
 vec2 roof=vec2(q.x-tower*.31,(q.y+.175)/scaleY);
 `).replace('j<3;j++','j<4;j++').replace('slit*vec3','relay*slit*vec3').replace('c+=vec3(.53','c+=relay*vec3(.53').replace('c+=lake','c+=relay*lake')
function lightPass(id,scene,own,U,values){
 const code={
 1:`float k=sat((time-.78)/.38);
 float r=length((p-vec2(0.,-.235))*vec2(1.,6.1));
 float radius=.58*k;
 a=gold*(.42*exp(-12.*r*r)+glow(r-radius,.006))*k*(1.-smoothstep(.56,.59,r))*(1.-smoothstep(1.3,2.73,time));
 float beam=noise(vec2((p.x-.24*p.y)*16.+time*.18,11.));
 a+=gold*.24*beam*beam*smoothstep(-.21,.43,p.y);`,
 2:`if(abs(p.x)<.67&&p.y>-.17){
 vec2 st=vec2(p.x-.08*p.y,p.y)*vec2(115.,5.);
 float rain=h(vec2(floor(st.x),2.));
 a=vec3(.35,.58,.69)*pow(1.-abs(fract(st.x)-.5)*2.,4.)*pow(fract(st.y+time*(4.+rain)+rain*13.),12.)*.55;}
 float b=smoothstep(.65,1.84,time);
 a+=mix(gold,vec3(.1,.74,.5),b)*exp(-abs(p.y+.21)*28.-abs(abs(p.x)-.45*(1.-b))*9.)*wave;`,
 3:`float f=clamp(round(p.x/.31),-2.,2.);
 float k=smoothstep(0.,.18,time-.2-(2.-f)*.275);
 float wake=exp(-abs(p.x-(.55-.38*time))*13.);
 float dx=p.x-.31*f+(wave-.5)*(.051+.062*wake);
 if(p.y<-.18)a=gold*k*exp(-abs(dx)*19.+(p.y+.18)*3.)*wave*wave*1.84;
 else a=gold*k*exp(-length(vec2(dx,p.y-.18-.052*f))*10.)*.54;`,
 4:`float lane=p.y-.18-.42*p.x;
 a=vec3(.43,.51,.81)*exp(-abs(lane)*12.)*pow(noise(p*27.+time*.03),3.)*.41;`,
 5:`float k=sat((time-.45)/.5);
 float w=sat((time-.95)/.72);
 a=gold*glow(length((p-vec2(-.15,.25)*(1.-k)-vec2(0.,-.03)*k)),.024)*sin(k*3.14);
 float y=p.y+.14;
 float x=abs(p.x)-.45+.034*sin(11.*y-3.*time)+.027*(noise(p*26.-time)-.5);
 float vapor=noise(vec2(x*57.,y*13.-4.*time));
 a+=vec3(.78,.73,.64)*smoothstep(.0,.05,y)*(1.-smoothstep(.08,.44,y))*exp(-x*x*450.)*vapor*vapor;
 a+=gold*glow(length((p-vec2(.45,-.148))*vec2(1.,4.))-.081*w,.003)*sin(w*3.14);`,
 6:`float shaft=noise(vec2((p.x-.42*p.y)*17.+.21*time,11.));a=vec3(.32,.51,.17)*shaft*shaft*smoothstep(-.15,.6,p.y);`,
 7:`float y=sat((.27-p.y)/.52);
 float x=-.25+.48*y+.17*sin(y*6.);
 float brush=noise(vec2(124.*(p.x-x),p.y*13.+time*2.));
 a=vec3(.57,.89,.85)*smoothstep(0.,.6,time)*brush*exp(-abs(p.x-x)*9.)*smoothstep(-.4,-.16,p.y)*(1.-smoothstep(.19,.3,p.y));`,
 8:`float r=length((p-vec2(0.,-.212))*vec2(1.,5.));
 float k=sat((time-.85)/.67);
 a=vec3(.64,.38,.17)*glow(r-.43*k,.013)*sin(k*3.14)*wave;`,
 9:`float gap=.157*min(1.,aspect/1.59);
 float i=clamp(round(p.x/gap),-4.,4.);
 float k=smoothstep(0.,.2,time-.145*(i+4.))*lit[int(i+4.)];
 float front=sat((time-lastLight)/1.3);
 float y=p.y+.23-.1*i*i*gap*gap;
 float rip=glow(y+.27*front,.012)*sin(front*3.14);
 float x=p.x-i*gap+step(y,0.)*(.019+.055*rip)*(wave-.5);
 a=vec3(1.,.36,.18)*k*exp(-abs(x/gap)*4.-abs(y)*12.)*(y>0.?.82:wave*1.7+.43*rip);`,
 10:`float at=sat((time-.44)/1.37);
 float x=(at-.5)*min(aspect*.8,N*unit*.99);
 a=vec3(1.,.64,.48)*exp(-abs(p.x-x)*12.-abs(p.y+.12)*16.)*wave*sin(3.14*at);`,
 11:`float b=sat((time-1.55)/.42);a=gold*exp(-length((p-vec2(0.,-.15))*vec2(1.,2.))*13.)*sin(3.14*b);`
 }[id]
 if(!code)return
 const lit=Array.from({length:9},(_,i)=>+values.includes(i))
 const sh=own(new T.ShaderMaterial({uniforms:{...U,N:{value:values.length},lit:{value:lit},lastLight:{value:.145*Math.max(0,lit.lastIndexOf(1))+.2}},transparent:true,blending:T.AdditiveBlending,depthWrite:false,
 vertexShader:'varying vec2 uv0;void main(){uv0=uv;gl_Position=vec4(position.xy,.996,1.);}',
 fragmentShader:sky.slice(0,sky.indexOf('void main'))+`
 uniform float lit[9],lastLight,N;
 float sat(float v){return clamp(v,0.,1.);}
 float glow(float d,float w){return w*w/(w*w+d*d);}
 void main(){
 vec2 p=(uv0-.5)*vec2(aspect,1.);
 vec3 a=vec3(0.),gold=vec3(1.,.58,.19);
 float wave=noise(p*vec2(35.,470.)+time*.76);
 ${code}
 gl_FragColor=vec4(min(a,vec3(.81)),1.);}`}))
 const film=new T.Mesh(own(new T.PlaneGeometry(2,2)),sh)
 film.renderOrder=-2;scene.add(film)
}

function motif(id,scene,own,random,values,low){
 const items=[],geos={},mats={}
 function add(kind,c,x,y,w,h,a=0,z=-.46){
 const geom=geos[kind]??=own(kind==='orb'?new T.SphereGeometry(1,12,8):kind==='ring'?new T.TorusGeometry(1,.034,6,48):kind==='cone'?new T.CylinderGeometry(.25,1,1,16):new T.BoxGeometry())
 const m=mats[c]??=own(new T.MeshStandardMaterial({color:c,roughness:.36,metalness:.21,emissive:c,emissiveIntensity:.23}))
 const o=new T.Mesh(geom,m);o.position.set(x,y,z);o.scale.set(w,h,w*.65);o.rotation.z=a;scene.add(o);return o
 }
 const gold=0xffb545,light=0xffe8ae,red=0xb82615,green=0x318565,dark=0x361f21
 const cues=[]
 if(id===1){
 const ring=add('ring',gold,0,-.235,.03,.01,0,-.24)
 for(let j=0;j<5;j++){
 const wings=[-1,1].map(d=>add('orb',light,0,0,.026,.003))
 cues.push(t=>wings.forEach((m,i)=>{
 const d=i*2-1,a=.63*Math.sin(5*t+.81*j)
 m.rotation.z=d*a;m.position.set(-.51+.17*t+j*.072+d*.026*Math.cos(a),.315-.021*j+.035*Math.sin(t*2+j)+.026*Math.sin(a),-.54)
 }))
 }
 const pool=add('orb',0x43251a,0,-.244,.59,.098,0,-.34)
 pool.scale.z=.02
 cues.push(t=>{const k=clamp((t-.78)/.38);ring.scale.set(.58*k,.094*k,.007)})
 for(let j=0;j<(low?5:12);j++){
 const m=new T.Mesh(base,back);scene.add(m)
 cues.push(t=>{
 const k=clamp((t-j*.065)/.99)
 m.visible=k>0
 const side=j%2?1:-1,b=1-k
 m.position.set(side*(3*b*b*k*.035+3*b*k*k*.43+k*k*k*(.405-.062*Math.floor(j/2))),.28*b*b*b+.99*b*b*k-.34*b*k*k-.22*k*k*k,-.38+.2*k)
 m.rotation.set(.84*k,pi+.7*(1-k),.63*Math.sin(pi*k+j)* (1-k));m.scale.setScalar(.003+.012*k)
 })
 }
 }
 if(id===5){
 const rooster=new T.Group();scene.add(rooster)
 const {part}=gardenTools(scene,own,random)
 rooster.position.set(-.23,.167,-.19)
 part('ball',0x603119,0,0,0,.069,.049,.038,-.26,rooster)
 for(let i=0;i<6;i++)part('ball',i%2?0x152c2d:0x336457,-.079,.026+.007*i,0,.077,.011,.014,-.07-.17*i,rooster)
 const crest=new T.Group();rooster.add(crest);crest.position.x=.04
 part('ball',0xa45416,0,.041,0,.031,.063,.025,-.3,crest)
 part('ball',0xb26919,.018,.091,0,.029,.026,.025,0,crest)
 part('ball',0x201503,.029,.098,.025,.004,.004,.004,0,crest)
 part('trunk',gold,.053,.087,.002,.011,.028,.009,-pi/2,crest)
 for(let j=0;j<4;j++)part('ball',red,.008+.009*j,.116,0,.008,.014,.009,.28,crest)
 for(const d of [-1,1])part('box',gold,d*.018,-.057,0,.004,.04,.005,.11*d,rooster)
 part('box',dark,0,-.08,0,.62,.018,.028,0,rooster)
 for(let i=0;i<24;i++)part('ball',i%3?0x32292a:0x483532,.277-i*.025,-.095,0,.013,.017,.037,.05,rooster)
 for(const side of [-1,1]){
 for(let i=0;i<3;i++){
 const basket=new T.Mesh(own(new T.CylinderGeometry(.09,.088,.029,36)),own(mat(0xb97734,.58)))
 basket.position.set(side*.45,-.22+i*.031,-.27);scene.add(basket)
 const edge=add('ring',0x73381a,side*.45,-.232+i*.031,.09,.09,0,-.27)
 edge.scale.z=.053;edge.rotation.x=1.38
 }
 }
 cues.push(t=>crest.rotation.z=-.84+.91*clamp((t-.1)/.4))
 }
 if(id===7){
 const paperMat=own(new T.ShaderMaterial({
 uniforms:{open:{value:0}},
 vertexShader:'varying vec2 st;void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec2 st;uniform float open;
 float hash(vec2 v){vec3 a=fract(v.xyx*vec3(.1031,.103,.0973));a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
 float ink(vec2 v){vec2 i=floor(v),f=fract(v);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
 void main(){
 vec2 p=vec2(st.x*open,st.y);
 float grain=ink(p*vec2(126.,51.));
 vec3 c=vec3(.94,.858,.698)+.055*(grain-.5);
 float bank=min(p.y,1.-p.y);
 if(bank<.056)c*=vec3(.48,.39,.27);
 if(abs(bank-.077)<.008)c*=.67;
 if(bank>.088){
 vec2 d=(p-vec2(.72,.67))*vec2(4.34,1.);
 c=mix(c,vec3(.75,.277,.136),1.-smoothstep(.093,.113,length(d)));
 for(int j=0;j<4;j++){
  float i=float(j),u=p.x*5.+23.*i;
  float h=.24+(.13+.48*ink(vec2(u,i))+.113*ink(vec2(4.*u,i))+.048*ink(vec2(17.*u,i)))*(1.-i*.236);
  float fog=1.-smoothstep(.0,.174,h-p.y);
  c=mix(c,vec3(.108,.182,.175)+.27*fog+.04*grain,(.32+.15*i)*(1.-smoothstep(h-.022,h+.014,p.y))*smoothstep(.21,.41,p.y));
 }
 if(p.y<.29)c-=.11*ink(p*vec2(23.,65.));
 if(abs(p.x-.094)<.012&&abs(p.y-.67)<.052)c=vec3(.62,.172,.083);
 }
 c*=.84+.16*smoothstep(0.,.039,min(p.x,open-p.x));
 gl_FragColor=vec4(c,1.);
 }`}))
 const paper=new T.Mesh(own(new T.PlaneGeometry(1,.212)),paperMat)
 scene.add(paper)
 const spindle=new T.Group();scene.add(spindle)
 for(const side of [-1,1]){
 const m=add('box',0x583625,0,.30,.016,.246,0,-.31)
 if(side>0)spindle.add(m);else m.position.x=-.46
 for(const z of [-1,1]){
 const end=add('orb',0xb68745,0,.30+z*.132,.011,.012,0,-.31)
 if(side>0)spindle.add(end);else end.position.x=-.46
 }}
 cues.push((t,r)=>{const k=clamp(t/.55)
 paperMat.uniforms.open.value=k;spindle.position.x=-.46+.92*k
 paper.scale.x=.92*k;paper.position.set(-.46+.46*k,.30,-.41)})
 }
 if(id===8){
 for(let j=0;j<15;j++){
 const x=(j-7)*.079,y=.217-.087*Math.abs(x)
 add('box',0x41281a,x,y-.079,.004,.298,.04)
 const cloth=own(new T.PlaneGeometry(.071,.096,13,4)),p=cloth.attributes.position
 const m=new T.Mesh(cloth,own(mat(j%3?0x8b2012:0xc88525,.71)))
 m.position.set(x,y,-.452);scene.add(m)
 cues.push(t=>{
 for(let i=0;i<p.count;i++){
 const u=cloth.attributes.uv.getX(i),v=cloth.attributes.uv.getY(i),a=9*u-6*t+2*v+19*x
 p.setXYZ(i,.069*u,(v-.5)*.096+u*(.009*Math.cos(a)+.014),.017*u*Math.sin(a))
 }p.needsUpdate=true;cloth.computeVertexNormals()
 })
 }
 }

 if([1,16,26,27].includes(id)){
 for(const k of [-1,1]){
 add('box',red,k*.51,0,.046,1)
 for(let i=0;i<5;i++)add('box',gold,k*.51,.26+i*.024,.063,.007)
 for(let i=0;i<6;i++)add('box',dark,k*(.57+i*.05),0,.009,.9)
 }
 for(let j=0;j<4;j++)add('box',j%2?gold:dark,0,.42-j*.022,1.29,.022)
 if(id===16){add('cone',0x996025,0,.25,.165,.23);for(let i=0;i<4;i++)add('ring',gold,0,.145+i*.034,.163-i*.017,.016)}
 if(id===27)for(let i=0;i<4;i++)items.push(add('orb',0xa57b49,0,.31,.15,.019))
 }
 if(id===2){
 const {part}=gardenTools(scene,own,random)
 for(const d of [-1,1]){
 const dragon=new T.Group();scene.add(dragon)
 const head=new T.Group();dragon.add(head)
 const segments=Array.from({length:34},(_,j)=>{
 const h=.024*(1-j/41)
 const m=part('ball',j%3?0xf1a543:0xffd17a,0,0,0,.036,h,h,0,dragon)
 m.material.emissive.setHex(0x552611)
 return m
 })
 part('ball',gold,0,0,0,.061,.037,.03,0,head)
 part('ball',0xdda940,.054,-.005,.01,.042,.019,.027,-.11,head)
 part('ball',light,.063,-.027,0,.035,.006,.024,-.22,head)
 for(const side of [-1,1]){
 part('ball',0x351710,.019,.008,.026*side,.009,.008,.007,0,head)
 part('trunk',light,-.039,.038,.013*side,.008,.1,.008,.93,head)
 for(let k=0;k<5;k++)part('trunk',0xd58618,-.044,.035-.014*k,.021*side,.011,.092,.008,.93+.25*k,head)
 }
 cues.push((t,r)=>{
 const w=Math.min(1,r/1.6),a=clamp(t/1.8),offset=.585-.49*a+.082*Math.sin(4.1*t)
 dragon.scale.set(-d*w,1,1)
 const pos=(m,u)=>{
 const v=9.1*u+3*(t-.16*clamp(u/.85))+d*.48
 m.position.set(-offset-u,.19+.103*Math.sin(v),-.27-.086*Math.cos(v))
 m.rotation.z=Math.atan(-.937*Math.cos(v))
 }
 pos(head,0)
 segments.forEach((m,j)=>pos(m,(j+1)*.025))
 })
 }
 }
 if(id===3){
 const relay=add('orb',light,0,0,.015,.015,0,.27)
 cues.push((t,r)=>{
  const q=clamp((t-1.3)/.92),span=Math.min(r*.82,values.length*.1881)
  relay.visible=t>=.2&&t<2.29
  if(t<1.3){const f=(t-.2)/1.1;relay.position.set(.62-1.24*f,.36-.21*f+.021*Math.sin(4*pi*f),.16)}
  else relay.position.set((q-.5)*span*(1-1/values.length),.034+.06*q+.19*Math.pow(1-q,12),.27)
 })
 }
 if(id===9){
 const wave=add('ring',0xffdfa2,0,-.22,.01,.01,0,-.35)
 cues.push(t=>{const k=clamp((t-1.16)/.85);wave.visible=k>0&&k<1;wave.scale.set(.81*k,.14*k,.005);wave.position.y=-.22-.16*k})
 }
 if(id===10){
 const {part,sliver}=gardenTools(scene,own,random)
 const bough=new T.Group();scene.add(bough);bough.position.set(-.61,.241,-.22)
 const petal=sliver(),buds=new T.InstancedMesh(petal,own(mat(0xffc2ae,.51)),185)
 own(buds);bough.add(buds)
 const obj=new T.Object3D()
 part('trunk',0x382011,.14,0,0,.021,.61,.012,-1.18,bough)
 for(let j=0;j<37;j++){
 const x=.52*random()-.08,y=.41*(x-.14)+.09*(random()-.5)
 for(let k=0;k<5;k++){
 const a=2*pi*k/5+j
 obj.position.set(x+.016*Math.cos(a),y+.016*Math.sin(a),.034+.007*random())
 obj.rotation.set(.19*random(),.47*random(),a-pi/2)
 obj.scale.set(.012,.019,.007);obj.updateMatrix();buds.setMatrixAt(5*j+k,obj.matrix)
 }}
 const drift=sliver(),rose=own(mat(0xffb4ae,.35))
 for(let j=0;j<(low?5:14);j++){
 const petal=new T.Mesh(drift,rose);scene.add(petal)
 cues.push((t,r)=>{const f=clamp((t-.26-j*.051)/1.41),a=f*pi*(1.5+j*.027)
 petal.visible=f>0&&f<1;petal.scale.set(.014,.023,.006)
 petal.position.set((f-.5)*Math.min(1.4,r)+.067*Math.sin(2*a+j),.32-.53*f+.072*Math.cos(a+j),.25)
 petal.rotation.set(a,.56*Math.sin(j+a),a*1.3+j)})
 }
 const drizzle=Array.from({length:low?12:36},()=>part('box',0xd4e9f9,random()*1.5-.75,0,-.43,.001,.032,.001,.097))
 Object.assign(drizzle[0].material,{transparent:true,opacity:.37,depthWrite:false})
 cues.push(t=>drizzle.forEach((m,j)=>m.position.y=.51-(j*.31+t*(1.13+j%4*.09))%1))
 }
 if(id===18)for(let i=0;i<52;i++){
 const r=.009+.026*(1-i/52)
 items.push(add('orb',i%4===0?gold:id===2?light:green,0,0,r,r))
 }
 if([17,23].includes(id))for(let j=-2;j<=2;j++){
 const x=j*.31,h=(j+3)*.052
 for(let i=0;i<4;i++){
 const y=h+i*.058
 add('box',dark,x,y,.091,.06)
 const lit=add('box',gold,x,y,.074,.024,0,-.425)
 if(id===3)cues.push(t=>lit.visible=t>.2+(2-j)*.275)
 add('cone',0x14232a,x,y+.031,.102-i*.009,.035,0,-.39)
 }}
 if(id===6){
 const {sliver}=gardenTools(scene,own,random),leaf=sliver(),sage=own(mat(0x496c29,.57))
 for(let j=0;j<7;j++){
 const branch=new T.Group();scene.add(branch)
 branch.position.set((j%2?1:-1)*(.49+random()*.3),.21+random()*.24,-.43)
 for(let k=0;k<9;k++){
 const m=new T.Mesh(leaf,sage);branch.add(m)
 const a=(k-4)*.29-.63
 m.scale.set(.011,.058+.052*random(),.023)
 m.rotation.z=a;m.position.set(.08*Math.sin(a),-.08*Math.cos(a),0)
 }
 cues.push(t=>branch.rotation.z=.064*Math.sin(t*2.1+j))
 }
 }
 if(id===13)for(let i=0;i<24;i++){
 let x=random()*1.8-.9
 add('box',green,x,0,.008+random()*.022,1.2,.12)
 for(let j=0;j<4;j++)add('orb',0x639743,x,random()-.5,.079,.009,random()*3)
 }
 if(id===9){
 const {sliver}=gardenTools(scene,own,random),petal=sliver()
 const silk=[0xff7866,0xffc7a3].map(c=>own(mat(c,.38)))
 for(let rank=0;rank<9;rank++){
 if(!values.includes(rank))continue
 const lamp=new T.Group();scene.add(lamp)
 const bulb=add('orb',light,0,0,.013,.018,0,-.1)
 const petals=Array.from({length:14},(_,i)=>{
 const hinge=new T.Group(),m=new T.Mesh(petal,silk[+(i>=7)])
 m.scale.set(.013,i>=7?.021:.029,.014);m.position.y=m.scale.y;hinge.add(m);lamp.add(hinge)
 hinge.rotation.order='YXZ';hinge.rotation.y=i*2*pi/7+(i>=7?.45:0)
 return hinge
 })
 cues.push((t,r)=>{
 const x=(rank-4)*.157*Math.min(1,r/1.59),k=clamp((t-rank*.145)*3.4)
 lamp.position.set(x,-.23+.1*x*x,-.12);lamp.scale.setScalar(Math.min(1.38,r/1.21))
 bulb.position.copy(lamp.position);bulb.position.y+=.021*lamp.scale.x;bulb.scale.setScalar(.013*k*lamp.scale.x)
 petals.forEach((m,i)=>m.rotation.x=.14+clamp(k*1.2-.2)*(i>=7?.62:1.12))
 })
 }
 }
 if([12,14,17,23].includes(id))for(let i=0;i<9;i++){
 const x=(i-4)*.157,y=id===23?.34-.18*x*x:-.23+.1*x*x
 for(let j=0;j<7;j++)items.push(add('orb',id===17?red:j%2?0xf17674:0xffb79c,x,y,.013,.035,j*.47-1.4))
 const bulb=add('orb',light,x,y,.017,.016,0,-.42)
 if(id===9)cues.push((t,r)=>{bulb.visible=values.includes(i)&&t>=.145*i;bulb.position.x=x*Math.min(1,r/1.59)})
 }
 if([15,19,20,21,22,24].includes(id)){
 add('orb',id===15?gold:0xdaeaff,-.35,.26,.104,.104)
 for(let j=0;j<6;j++)items.push(add('ring',id===19?gold:0xb4e4ff,0,-.25,.14,.036))
 if(id===24){add('box',light,.25,.32,.002,.46);add('ring',gold,.25,.055,.038,.047)}
 }
 if(id===25)for(let j=0;j<24;j++)items.push(add('box',0xe6dcff,.024*Math.sin(j*1.7),.51-j*.021,.009,.045,Math.cos(j*1.7)))
 if([26,27].includes(id))for(let k of [-1,1]){
 for(let j=0;j<3;j++)add('cone',j===1?green:light,k*.45,-.22+j*.026,.093-j*.009,.03)
 for(let j=0;j<16;j++)items.push(add('orb',0xc2ac90,k*.45,-.13,.003,.008))
 }
 return (t,reduce,ratio)=>{
 if(reduce)t=1.45
 cues.forEach(fn=>fn(t,ratio))
 items.forEach((o,i)=>{
 if(id===2||id===18){
 const u=t*2.2-i*.074;o.position.set(.58*Math.sin(u),.215+.13*Math.sin(2*u),-.45+.12*Math.cos(u))
 }else if(id===25)o.visible=!reduce&&t>.7&&t<1.05&&i<(t-.7)*190
 else if(id===27&&i<4){o.rotation.z=i*pi/2+t*6*pi/8;o.position.x=.15*Math.cos(o.rotation.z);o.position.y=.31+.15*Math.sin(o.rotation.z)}
 else if([5,26,27].includes(id)){const u=(i/16+t*.63)%1;o.position.y=-.16+.31*u;o.position.x=Math.sign(o.position.x)*.45+.013*Math.sin(8*u+t);o.scale.x=.009*(1-u)}
 else if([15,19,20,21,22,24].includes(id)){let u=(i/6+t*.43)%1;o.scale.set(.66*u,.12*u,.01);o.rotation.z=id===19?u*6:0}
 else {if(id===9){const rank=Math.floor(i/7);o.visible=values.includes(rank);o.position.x=(rank-4)*.157*Math.min(1,ratio/1.59)}let u=clamp((t-Math.floor(i/7)*(id===23?.135:.145))*3);o.scale.y=.041*u;o.position.y+=0;o.rotation.z=((i%7)-3)*.46*u}
 })
 }
}

const controllers=["GateDrop", "RainDragons", "TowerRelay", "StarLift", "RoosterDawn", "BambooDew", "ScrollRiver", "BattleRanks", "LotusRow", "FloralRelief", "SunMoonTriad", "PetalSilence", "JadeCaustic", "SeasonWinds", "CloudSteps", "BellPulse", "MapleReturn", "DragonPearls", "InkVortex", "MoonDraw", "ShadowSets", "ImmortalTide", "HarbourLotus", "GoldenHook", "StormPeaks", "TeaOpening", "TeaLobby"]
const durations=[2.8, 3.2, 2.6, 3.1, 2.2, 2.3, 3.0, 2.7, 2.8, 2.4, 2.5, 2.6, 2.3, 3.0, 2.7, 2.5, 2.5, 3.4, 2.9, 2.4, 2.2, 3.3, 2.9, 2.4, 2.7, 1.9, 8.0]
function epilogue(id,scene,own,values,params){
 if(id===18){
  const layers=[]
  for(let k=0;k<5;k++){
   const shape=new T.Shape();shape.moveTo(-1.4,-.6)
   for(let j=0;j<=256;j++){
    const x=j/256*2.8-1.4,u=x*5.2+k*8
    const y=.28-k*.093+.126*Math.cos(u)+.056*Math.sin(u*2.21)+.018*Math.sin(7.9*u)+.008*Math.sin(u*19)
    shape.lineTo(x,y)
   }
   shape.lineTo(1.4,-.6);shape.closePath()
   const m=new T.Mesh(own(new T.ShapeGeometry(shape)),own(new T.ShaderMaterial({
    transparent:true,depthWrite:false,uniforms:{wipe:{value:0},layer:{value:k}},
    vertexShader:'varying vec2 xy;void main(){xy=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`varying vec2 xy;uniform float wipe,layer;
    void main(){float grain=.032*sin(xy.y*460.+8.*sin(xy.x*61.))+.023*sin(xy.x*243.+xy.y*178.);
    float wet=1.-smoothstep(wipe-.22,wipe+.05,xy.x+grain);
    float mist=smoothstep(-.01,.32,xy.y+.093*layer+grain*.3);
    gl_FragColor=vec4(mix(vec3(.77,.82,.77),vec3(.022,.106,.126),.22+.116*layer+.24*mist),wet*.83);}`
   })))
   m.position.z=-1.21+k*.083;m.renderOrder=k+1;scene.add(m);layers.push(m)
  }
  return t=>layers.forEach((m,k)=>{m.material.uniforms.wipe.value=-1.45+3.2*clamp((t-.14*k)/1.26);m.position.y=.12*(1-clamp(t/2))})
 }
 if(id===25){
  const {sliver}=gardenTools(scene,own,null),g=sliver()
  const mats=[0xfbe2ce,0xe48693,0xf2bbaf].map(c=>own(mat(c,.46)))
  const buds=Array.from({length:13},(_,i)=>{
   const b=new T.Group();scene.add(b)
   b.position.set(i?Math.cos(i*2.4)*(.29+.041*i):0,i?-.09+Math.sin(i*2.4)*.305:-.35,.08)
   for(let k=0;k<14;k++){const v=new T.Mesh(g,mats[k%3]);b.add(v)}
   return b
  })
  return t=>buds.forEach((b,i)=>{
   const f=clamp((t-1.04-i*.061)*2.15),a=1-(1-f)**3
   b.visible=f>0;b.scale.setScalar(a*(i?.73:1.35))
   b.children.forEach((v,k)=>{
    const q=k*2.4,r=(k<8?.043:.022)*a
    v.position.set(-r*Math.sin(q),r*Math.cos(q),k*.002)
    v.scale.set(.02,k<8?.042:.029,.028);v.rotation.set(.91-.75*a,0,q,'ZXY')
   })
  })
 }
 if(id===4&&new Set(values).size===13&&values.every(x=>x>=27||x%9===0||x%9===8)){
  const points=[...new Set(values)].map((x,i)=>new T.Vector3(.72*Math.cos(i*.483),.18+.22*Math.sin(i*.483),.12))
  const g=own(new T.BufferGeometry().setFromPoints([...points,points[0]]))
  const line=new T.Line(g,own(new T.LineBasicMaterial({color:0xe4d9aa,transparent:true})));scene.add(line)
  const {part}=gardenTools(scene,own,null)
  const stars=points.map(p=>part('ball',0xffe9b7,p.x,p.y,p.z,.009,.009,.009))
  return t=>{g.setDrawRange(0,Math.floor(14*clamp(t/1.2)));line.material.opacity=1-clamp((t-1.28)*2)
   stars.forEach((m,i)=>{const u=clamp((t-1.41-i*.055)/.89);m.visible=t>i*.083;m.position.y=points[i].y-u*u*.71;m.position.x=points[i].x+.16*u})}
 }
 return ()=>{}
}

// Additional scenery uses centimetre-independent stage units (one viewport height).
function setPieces(id,scene,own,random){
 const {part,sliver}=gardenTools(scene,own,random)
 const root=new T.Group();scene.add(root)
 const actions=[],gold=0xeab25e,oak=0x48261b,tea=0x153d39,ivoryWhite=0xffefd1
 function block(c,x,y,z,w,h,d,a=0){return part('box',c,x,y,z,w,h,d,a,root)}
 function bead(c,x,y,z,w,h=w,a=0){return part('ball',c,x,y,z,w,h,w,a,root)}
 function tube(c,points,width){
 const curve=new T.CatmullRomCurve3(points.map(([x,y,z])=>new T.Vector3(x,y,z)))
 const pipe=new T.Mesh(own(new T.TubeGeometry(curve,24,width,6,false)),own(mat(c,.39)));root.add(pipe);return pipe
 }
 function grouped(g,count,layout){
 const batch=own(new T.InstancedMesh(g,own(mat(0xffffff,.49)),count)),pose=new T.Object3D()
 root.add(batch)
 for(let i=0;i<count;i++){const [c,x,y,z,w,h,d,angle,roll=0]=layout(i)
 pose.position.set(x,y,z);pose.scale.set(w,h,d);pose.rotation.set(roll,0,angle);pose.updateMatrix()
 batch.setMatrixAt(i,pose.matrix);batch.setColorAt(i,new T.Color(c))}
 return batch
 }
 function bough(x,y,dir,c,span){
 const pt=a=>[x+dir*span*a,y+.059*Math.sin(a*5.)-.16*a,-.29+.07*a]
 tube(oak,[0,.2,.36,.7,1].map(pt),.009)
 const buds=Array.from({length:87},()=>{let a=random(),p=pt(a);return [p[0]+.062*(random()-.5),p[1]+.11*(random()-.5),p[2]+random()*.05]})
 const mesh=grouped(sliver(),435,j=>{
 const [x,y,z]=buds[j/5|0],a=j*1.25664
 return [c[j%c.length],x+.012*Math.sin(a),y+.012*Math.cos(a),z,.007,.013,.009,-a,random()-.5]})
 actions.push(t=>mesh.rotation.z=.008*Math.sin(t*2))
 }
 function boat(x,y,s){
 const hull=new T.Group();root.add(hull)
 part('ball',oak,0,0,0,.127,.018,.041,0,hull)
 part('box',0xc87732,0,.028,0,.129,.045,.046,0,hull)
 for(let i=-3;i<=3;i++)part('box',oak,.021*i,.028,.025,.005,.052,.003,0,hull)
 part('ball',0x241922,0,.053,.01,.089,.014,.031,0,hull)
 part('ball',0xff9f27,-.094,.04,.018,.01,.016,.01,0,hull).material.emissive.setHex(0xcf5116)
 hull.scale.setScalar(s)
 actions.push(t=>hull.position.set(x+.043*t,y+.003*Math.sin(6*t),-.45))
 }
 function lantern(x,y,s){
 const light=new T.Group();root.add(light);light.position.set(x,y,-.31);light.scale.setScalar(s)
 part('box',oak,0,.19,0,.004,.31,.004,0,light)
 part('ball',0xa42311,0,0,0,.057,.077,.051,0,light).material.emissive.setHex(0x842204)
 for(let i=-3;i<=3;i++)part('ball',0xe4842f,.014*i,0,.05-.0025*i*i,.0012,.066,.001,0,light)
 for(let d of [-1,1])part('trunk',gold,0,d*.068,0,.031,.012,.031,0,light)
 for(let k=-3;k<=3;k++)part('box',0xbe3c18,k*.003,-.114,0,.002,.084,.003,k*.029,light)
 actions.push(t=>light.rotation.z=.09*Math.sin(t*2+x*5))
 }
 function wall(x,y,width,count){
 const height=width*1.38
 grouped(own(new T.BoxGeometry()),count*2,j=>{
 const i=j>>1,v=(i-(count-1)/2)*width
 return [j%2?tea:ivoryWhite,x+v,y+.06*v*v+(j%2?.003:0),-.25+(j%2?-.016:0),width*.94,height,.018,-.1*v,-.58]})
 }
 switch(id){
 case 1:
 for(const side of [-1,1]){
 tube(0x282225,[[0,.394,-.45],[.35*side,.372,-.45],[.6*side,.401,-.45],[.71*side,.47,-.45]],.022)
 lantern(.442*side,.257,.72)
 }
 wall(0,-.34,.052,18);break
 case 2:lantern(-.68,.27,1.15);lantern(.7,.32,.65);break
 case 3:boat(-.7,-.16,.67);boat(.25,-.18,.4);break
 case 4:
 for(let d of [-1,1]){
 tube(0x121721,[[d*.43,-.21,-.49],[d*.66,-.18,-.49],[d*.84,-.071,-.49]],.017)
 lantern(d*.69,-.242,.48)}
 break
 case 5:
 lantern(.63,.33,1.1)
 for(let i=0;i<6;i++)bead(ivoryWhite,(i>2?.45:-.45)+(i%3-1)*.05,-.135,-.26,.026,.024)
 wall(-.24,-.276,.044,9);break
 case 6:
 grouped(own(new T.DodecahedronGeometry(1,0)),261,i=>{let x=random()*1.72-.86;return [[0x344923,0x5a7136,0x263626][i%3],x,-.28+.09*x*x+random()*.07,-.32,.061,.03,.04,random()]})
 break
 case 7:boat(-.45,.012,.48);boat(.35,-.092,.29);break
 case 8:
 for(let side of [-1,1]){
 const drum=part('trunk',0x811f13,side*.55,-.13,-.27,.128,.14,.128,0,root);drum.rotation.x=1.39
 bead(0xc89557,side*.55,-.118,-.207,.116,.116).scale.z=.014
 for(let i=0;i<23;i++)bead(gold,side*.55+.104*Math.cos(i*.273),-.118+.104*Math.sin(i*.273),-.181,.004)
 actions.push(t=>drum.scale.y=.14+.016*Math.exp(-t*6)*Math.sin(62*t))
 }break
 case 9:boat(.39,-.128,.51);bough(-.91,.41,1,[0x36462f,0x1c2b29],.43);break
 case 10:bough(.89,.41,-1,[0xfca2a2,0xfce5ba,0xee8464],.76);bough(-.87,.15,1,[0xfbd6b8,0xdc6e5a],.43);break
 case 12:bough(.87,.48,-1,[0xe1ae9d,0xffd6bb,0x9e5147],.51);lantern(-.57,.2,.66);break
 case 13:
 grouped(sliver(),133,i=>{const x=.81-random()*1.62;return [0x1a522d,x,.47-.34*x*x+random()*.09,-.3,.018,.09,.014,x*2+random()]});break
 case 14:bough(-.87,.31,1,[0xf798bf,0xffd4d0],.47);bough(.87,.14,-1,[0xb3351e,0xda6821],.39);break
 case 15:for(let j=0;j<9;j++)block(0x72634f,0,.139-j*.031,-.34,.28+j*.097,.026,.068);break
 case 16:lantern(-.59,.31,.83);for(let j=0;j<3;j++){block(0x773521,-.44+.017*j,-.015,-.2,.004,.29,.007,.05*j);bead(0xff5e19,-.44+.01*j,.131,-.2,.004)}break
 case 17:bough(-.91,.46,1,[0xbb2518,0xfd8523,0x83281b],.82);bough(.9,.28,-1,[0xed4618,0xb93211],.39);boat(-.32,-.13,.54);break
 case 18:
 for(let d of [-1,1])tube(0x163f35,[[d*.87,-.16,-.59],[d*.72,.25,-.59],[d*.79,.49,-.59]],.019)
 break
 case 19:{
 const leaves=grouped(own(new T.OctahedronGeometry()),228,j=>{let r=random()*.68,a=j*2.4;return [j%2?gold:0xa07744,r*Math.cos(a),r*Math.sin(a),-.23,.001+random()*.004,.007,.003,a]})
 actions.push(t=>{leaves.rotation.z=-t*.84;leaves.scale.setScalar(.86+.26*Math.abs(t-1.8))})
 break}
 case 20:wall(-.46,-.31,.047,8);boat(.42,-.127,.38);break
 case 21:for(let i=0;i<6;i++)block(0x130f15,-.681+i*.269,.445,-.46,.015,.255,.031,-.95);break
 case 22:for(let i=0;i<5;i++)tube(0x8b4826,[[-.92,-.31-i*.031,-.31],[-.63,-.39-i*.031,-.31],[-.28,-.46-i*.031,-.31]],.013);break
 case 23:boat(-.74,-.068,.47);break
 case 24:boat(.47,-.143,.31);bough(-.88,.42,1,[0x1d3437,0x24382a],.35);break
 case 25:
 grouped(own(new T.BoxGeometry()),126,j=>{const i=j%9,k=j/9|0,x=(i-4)*.179;return [0x2b3656,x+.01*Math.sin(k),-.23+.022*k+.11*Math.cos(i*3),-.7,.121,.019,.04,.03]});break
 case 26:lantern(-.49,.32,.84);wall(-.11,-.278,.047,12);break
 case 27:lantern(-.59,.33,.92);wall(-.25,-.199,.029,13);break
 }
 return (t,r)=>{root.scale.x=Math.min(1,r/1.68);for(const fn of actions)fn(t)}
}
// Screen-space light and weather, compiled only for the selected scene.
function atmosphere(id,source){
 if(id===11)return source
 const paint={
 1:`float cloud=veil(P*vec2(4.,11.)-vec2(T*.21,.0));float opening=length(P-vec2(.0,.28));
 C=mix(C,vec3(1.,.92,.76),smoothstep(.39,.81,cloud)*smoothstep(-.2,.34,P.y)*.78);
 C+=vec3(1.,.63,.23)*exp(-opening*4.)*(.35+.5*pow(abs(sin(atan(P.y-.28,P.x)*19.+T*.3)),8.));
 if(P.y<-.215){vec2 q=P*vec2(1.,3.);C*=.63+.37*step(.0,.59-length(q+vec2(0.,.73)));}`,
 2:`C*=vec3(.51,.68,.69);if(P.y>-.12){vec2 d=vec2(P.x+.15*P.y,P.y+T*1.1)*vec2(165.,8.);
 float rain=step(.8,h(floor(d)))*exp(-abs(fract(d.x)-.5)*7.)*smoothstep(.0,.77,fract(d.y));
 C+=rain*vec3(.35,.52,.62);}
 for(int i=0;i<2;i++){float k=float(i)*2.-1.,a=P.y*12.+T*3.+k;
 float x=P.x-k*(.43+.13*sin(a));C+=vec3(.38,.25,.065)*exp(-abs(x)*17.)*smoothstep(-.17,.1,P.y);}`,
 3:`float v=clamp((T-.2)/1.1,0.,1.);float x=2.-P.x/.31;
 float y=.23-.045*x+.13*abs(sin(x*3.14159));
 C+=vec3(1.,.61,.19)*wire(P.y-y,.002)*smoothstep(x,x+.22,v*4.3)*step(0.,x)*step(x,4.);
 if(P.y<-.19){float w=abs(P.x+.76-T*.24);C+=vec3(.78,.47,.16)*wire(P.y+.27+w*.11,.003)*exp(-w*10.);}`,
 4:`vec2 d=P-vec2(.11,.33);float a=atan(d.y,d.x);
 float neb=veil(vec2(a*1.6,length(d)*12.-T*.27));C+=vec3(.22,.22,.56)*pow(neb,3.);
 for(int j=0;j<3;j++){float k=float(j),x=P.x+.87-mod(T*.65+k*.49,2.1);C+=vec3(.7,.85,1.)*wire(P.y-.12-.15*k+x*.38,.001)*exp(-abs(x)*9.)*step(x,.0);}`,
 5:`vec2 s=P-vec2(.36,.27);float a=atan(s.y,s.x);C+=vec3(.98,.45,.08)*exp(-length(s)*5.)*(.6+.33*sin(33.*a+T*.4));
 if(P.y<-.15){vec2 d=(P-vec2(-.4,-.29))*vec2(1.,3.);
 C+=vec3(.82,.52,.26)*wire(length(d)-max(.0,T-.95)*.22,.005)*step(length(d),.23);}`,
 6:`float l=veil(P*vec2(16.,2.)+vec2(T*.11,0.));C*=.76+.4*l;
 for(int j=0;j<12;j++){float i=float(j);vec2 d=P-vec2(.79*sin(i*11.+T*.13),.12+.31*sin(i*71.+T*.68));C+=vec3(.65,1.,.13)*exp(-length(d)*90.)*(.6+.42*sin(T*4.+i));}`,
 7:`float v=veil(P*vec2(6.,14.)+T*.05);
 C=mix(C,vec3(.8,.86,.75),.31*v);C*=vec3(.82,1.,.98);
 float x=P.x-.31*sin(P.y*8.+1.2);C+=vec3(.56,.83,.83)*wire(x,.034)*(.5+.39*sin(97.*P.y+T*12.));`,
 8:`float dirt=veil(P*vec2(17.,73.));C*=.6+.44*dirt;
 if(P.y<-.18)C+=vec3(.88,.58,.19)*smoothstep(.54,.76,dirt)*exp(-abs(P.x-.21)*5.);
 float u=T-.85;vec2 b=P*vec2(1.,3.)+vec2(.0,.79);
 if(u>0.)C+=vec3(.69,.43,.21)*wire(length(b)-u,.012)*exp(-u*3.)*dirt;`,
 9:`C=mix(C,vec3(.53,.21,.29),.29*exp(-abs(P.y-.11)*5.));
 for(int j=0;j<8;j++){float k=float(j),x=abs(P.x)-.49-k*.052;
 float y=.5-.24*h(vec2(k,4.))-P.y;float v=x-.022*sin(y*7.+T);
 if(y>0.)C*=1.-.76*wire(v,.003);}
 C+=vec3(.37,.19,.18)*veil(P*vec2(3.,28.)+T*.06)*exp(-abs(P.y+.13)*9.);`,
 10:`C*=vec3(.92,.76,.61);vec2 rain=(P+vec2(P.y*.21,T*.72))*vec2(143.,13.);
 C+=.26*step(.79,h(floor(rain)))*wire(fract(rain.x)-.5,.08)*fract(rain.y);
 vec2 a=P*vec2(8.,11.);float b=h(floor(a));float r=length(fract(a)-.5);
 C+=vec3(1.,.4,.31)*wire(r-.31,.09)*smoothstep(.8,.99,b)*smoothstep(.25,.71,abs(P.x));`,
 12:`vec2 a=P+vec2(-.43,-.26);float r=length(a);C+=vec3(.27,.36,.47)*exp(-4.*r);
 float m=veil(P*vec2(5.,18.)+vec2(T*.22,0.));C+=vec3(.25,.29,.4)*m*m*exp(-abs(P.y-.12)*5.);
 C*=1.-.52*smoothstep(.44,.86,abs(P.x));`,
 13:`float s=0.;vec2 w=P*11.;for(int j=0;j<3;j++){w+=vec2(sin(w.y+T),cos(w.x-T));s+=sin(w.x+w.y);}
 C+=vec3(.27,.88,.56)*pow(max(0.,s*.3333),6.)*smoothstep(.0,.3,-P.y)*exp(-abs(P.x+.5-.6*T)*2.4);
 C*=.78+.24*smoothstep(-.6,.6,T*1.9-P.x-.3);`,
 14:`vec2 d=P*vec2(1.,1.55);float a=atan(d.y,d.x),r=length(d);
 vec3 season=mix(vec3(1.,.45,.51),vec3(.26,.74,.52),smoothstep(-.9,.8,sin(a)));
 season=mix(season,vec3(1.,.36,.063),smoothstep(.1,.97,cos(a)));season=mix(season,vec3(.6,.82,1.),smoothstep(.0,.97,-sin(a)));
 C+=season*(.11+.41*pow(.5+.5*cos(a+3.02*T-3.14),8.))*wire(r-.42,.047);`,
 15:`float u=veil(P*vec2(4.,14.)-vec2(T*.24,.0));C=mix(C,vec3(1.,.91,.76),.79*smoothstep(.43,.77,u)*smoothstep(-.16,.16,P.y));
 float path=P.x+.42-(.48-P.y)*.71;C+=vec3(1.,.73,.34)*wire(path,.08)*smoothstep(.07,.24,T)*(.5+.48*sin(64.*path));`,
 16:`float x=P.x+.36-.57*(.5-P.y);
 C+=vec3(.86,.54,.24)*wire(x,.1)*(.25+.16*sin(x*79.));
 for(int j=0;j<3;j++){float k=float(j),y=P.y+.13;float v=P.x+.44-k*.018-.048*sin(y*14.-T*2.+k)-.16*y;C+=vec3(.28,.26,.24)*wire(v,.009)*smoothstep(0.,.12,y)*exp(-max(0.,y)*3.);}`,
 17:`float n=veil(P*8.+T*.04);C+=vec3(.83,.22,.036)*n*n*smoothstep(.3,.68,abs(P.x))*smoothstep(-.16,.37,P.y);
 if(T>1.65){vec2 d=P-vec2(.39,-.2);d.y*=4.;C+=vec3(1.,.52,.14)*wire(length(d)-(T-1.65)*.41,.005)*exp(-length(d)*3.);}`,
 18:`float u=max(.0,T-2.19);vec2 p=vec2(abs(P.x)-.26-u*.23,P.y+.17);
 float spray=veil(p*vec2(18.,9.)+vec2(0.,-T*2.));
 C+=vec3(.39,.88,.94)*spray*wire(p.y+.93*p.x*p.x-u*(1.1-u)*1.1,.045)*smoothstep(0.,.19,u)*smoothstep(.15,.46,abs(P.x));`,
 19:`vec2 d=P-vec2(0.,.19);float r=length(d),a=atan(d.y,d.x)-T*.97;
 float sw=veil(vec2(10.*r+2.*sin(3.*a+r*16.),cos(a*3.)+r*23.));C*=.36+.85*sw;
 C+=vec3(1.,.64,.19)*smoothstep(.63,.87,sw)*exp(-r*1.4)*(.65+.33*cos(7.*a+T*5.));`,
 20:`if(P.y<-.09){vec2 q=P*vec2(21.,430.);float v=noise(q+T);
 C+=vec3(.51,.74,.95)*wire(P.x-.28+(v-.5)*.18,.032)*v*v;}
 C+=vec3(.19,.33,.51)*pow(veil(P*vec2(4.,21.)-T*.11),3.)*exp(-abs(P.y)*7.);`,
 21:`vec2 v=P-vec2(.22,.24);float x=v.x-v.y*.81;float cut=step(.15,fract(x*11.));
 C+=vec3(.23,.37,.67)*wire(x,.15)*cut*smoothstep(.0,.74,T)*(.4+.54*veil(P*7.));
 C*=1.-.63*smoothstep(.41,.78,abs(P.x));`,
 22:`float x=P.x+.75-T*.51;float d=P.y+.19-.12*sin(P.x*5.+T*3.);
 if(P.y<-.09)C+=vec3(.82,.97,1.)*wire(d,.016)*veil(P*vec2(37.,66.)-T);
 C+=vec3(.94,.53,.27)*wire(x,.12)*smoothstep(-.19,.41,P.y)*.41;`,
 23:`float boat=P.x+.68-T*.21;float y=P.y+.076;
 if(abs(boat)<.087&&abs(y)<.017)C=vec3(.056,.073,.094)+vec3(.94,.63,.25)*step(.35,fract(boat*69.))*step(.003,y);
 if(boat<0.)C+=vec3(.32,.54,.72)*wire(y+.021-.15*boat,.002)*exp(6.*boat);
 float u=T-2.;if(u>0.)C+=vec3(1.,.68,.19)*wire(P.x,.029)*step(.37-u*1.6,P.y)*step(P.y,.37)*exp(-u*2.);`,
 24:`float shore=veil(P*vec2(9.,5.));float y=P.y+.087;
 C*=1.-.72*smoothstep(.36,.72,abs(P.x))*smoothstep(.43,.75,shore);
 C+=vec3(.31,.51,.66)*exp(-abs(y)*14.)*shore;
 if(T>1.2)C+=vec3(.8,.89,1.)*wire(P.x-.22+(T-1.2)*.68,.012)*wire(y+.13,.006);`,
 25:`float cloud=veil(P*vec2(4.,9.)-T*.16);C*=vec3(.64,.63,1.15)*(.57+.67*cloud);
 C+=vec3(.34,.18,.77)*cloud*exp(-abs(P.y-.29)*5.)*smoothstep(.0,.71,T)*exp(-max(.0,T-.71)*2.5);
 if(P.y<-.23)C+=vec3(.26,.33,.67)*noise(P*vec2(34.,388.)+T)*wire(P.x,.15);`,
 26:`float y=P.y+.08;float s=veil(P*vec2(13.,7.)-vec2(.0,T*.86));
 C+=vec3(.83,.72,.54)*wire(P.x-.47+.12*y,.049)*s*s*smoothstep(.0,.14,y);
 float a=P.x-.08-.7*(.52-P.y);C+=vec3(.86,.57,.19)*wire(a,.12)*smoothstep(.0,.6,T)*.41;`,
 27:`float t=T*.785398;vec2 d=P+vec2(.36-.09*sin(t),.0);
 C*=.72+.25*smoothstep(-.34,.12,d.x-.52*d.y);
 C+=vec3(.65,.39,.18)*wire(d.x-.56*d.y,.18)*(.37+.26*cos(61.*(d.x-.56*d.y)));
 for(int j=0;j<2;j++){float i=float(j),u=fract(T*.5+.5*i);vec2 q=P-vec2(.49-.89*i+.032*sin(u*6.28),-.26+.38*u);C+=vec3(.32,.28,.22)*exp(-length(q)*22.)*sin(u*3.14);}`
 }[id]
 if(!paint)return source
 return source.replace('void main()',`
 float wire(float x,float w){return w*w/(w*w+x*x);}
 float veil(vec2 q){return .52*noise(q)+.28*noise(q*2.04)+.14*noise(q*4.7)+.06*noise(q*11.);}
 vec3 weather(vec3 C,vec2 P,float T){${paint}
 return max(vec3(.0),C)*(1.-.24*dot(P,P));}
 void main()`).replace('gl_FragColor=vec4(c,1.);','gl_FragColor=vec4(weather(c,(uv0-.5)*vec2(aspect,1.),time),1.);')
}

function play(input        ){
 // Only FX11 (日月三元) is open; every other effect is disabled at the source.
 if(!input||input.effectId!=='FX11')return {finished:Promise.resolve('disabled'),skip(){},cancel(){},stats:{},speed:1,step(){}}
 if(seen.has(input.eventId))return seen.get(input.eventId)
 current?.cancel()
 let resolve,closed=false,raf,scene,root,box,button,voices=[],resources=[],elapsed=0,last=0
 const finished=new Promise(r=>resolve=r)
 function end(reason){
 if(closed)return
 closed=true;cancelAnimationFrame(raf);removeEventListener('pagehide',handle.cancel)
 for(const v of voices){v.stop();v.disconnect()}
 for(const x of resources)x.dispose()
 scene?.clear();if(root){for(const n of [...root.children])n.destroy();root.destroy();ccm.CCObject?._deferredDestroy?.()}box?.remove();button?.remove()
 renderer?.renderLists.dispose();current=null;handle.stats={nodes:0,voices:0,pool:cache.size};resolve(reason)}
 const handle={finished,skip:()=>end('skipped'),cancel:()=>end('cancelled'),stats:{},speed:1,step:()=>{elapsed+=1/60}}
 current=handle;seen.set(input.eventId,handle)
 if(seen.size>128)seen.delete(seen.keys().next().value)
 try{
 const id=Number(input.effectId.slice(2)),tri=input.effectId==='FX11',p=input.params
 const next=id===21||id>=22&&p.next===true
 if(next&&id===21&&(!Array.isArray(p.backAnchors)||p.backAnchors.length<1||p.backAnchors.length>4||p.backAnchors.some(g=>!Number.isInteger(g.count)||g.count<1||g.count>4)))throw Error('backs')
 const values=next&&id===21?Array(p.backAnchors.reduce((n,g)=>n+g.count,0)).fill(null):next&&id===27?[]:tri?p.dragonSlots:p.orderedTiles,win=id===21?undefined:p.winningIndex
 if(!/^FX(0[1-9]|1[0-9]|2[0-7])$/.test(input.effectId)||!Array.isArray(values)||(!values.length&&id!==27)||values.length>20||id!==21&&values.some(n=>!Number.isInteger(n)||n<(tri?31:0)||n>(tri?33:41))||!tri&&id!==21&&id!==27&&(!Number.isInteger(win)||win<0||win>=values.length))throw Error('params')
 const loop=id===27&&p.mini;const list=loop||next&&id===27?[]:id===19?[...new Set(values.filter(n=>n>=27&&n<34))]:id===14?[27,28,29,30].filter(n=>values.includes(n)&&Object.values(p.windMap||{}).includes(n)):tri?[31,32,33].filter(n=>values.includes(n)):values.slice()
 const special=id>=21&&!next?undefined:({12:PetalSilence,13:JadeCaustic,14:SeasonWinds,15:CloudSteps,16:BellPulse,17:MapleReturn,18:DragonPearls,19:InkVortex,20:MoonDraw,21:ShadowSets,22:ImmortalTide,23:HarbourLotus,24:GoldenHook,25:StormPeaks,26:TeaOpening,27:TeaLobby})[id]
 root=new ccm.Node(controllers[id-1])
 scene=new T.Scene()
 const camera=new T.OrthographicCamera(-1,1,.5,-.5,.01,12);camera.position.z=5
 renderer??=new T.WebGLRenderer({antialias:true,alpha:true})
 if(!renderer.capabilities.isWebGL2)throw Error('WebGL2')
 box=renderer.domElement;box.style.cssText='position:fixed;inset:0;width:100vw;height:100dvh;pointer-events:none;z-index:99990;opacity:0'
 button=document.createElement('button');button.textContent='跳过  ›';button.style.cssText='position:fixed;top:6%;right:5%;z-index:99991;background:#101923ad;border:1px solid #eddaac66;color:#ffeac2;padding:9px 21px;border-radius:22px;cursor:pointer';button.dataset.skip29='';button.onclick=handle.skip;button.style.visibility='visible'
 box.dataset.fx=input.effectId
 if(loop){box.style.zIndex="1";document.body.prepend(box)}else document.body.append(box,button);addEventListener('pagehide',handle.cancel)
 const own=x=>(resources.push(x),x),low=input.quality==='low',U={caustic:{value:new T.Vector2(0,-.19)},warmth:{value:[1,5,8,10,15,16,17,26,27].includes(id)?.88:0},time:{value:0},aspect:{value:1},unit:{value:1},drift:{value:low?0:.028},tri:{value:+tri},activeSlots:{value:new T.Vector3(...[31,32,33].map(n=>+(tri&&list.includes(n))))}}
 const bg=new T.Mesh(own(new T.PlaneGeometry(2,2)),own(new T.ShaderMaterial({uniforms:U,vertexShader:'varying vec2 uv0;void main(){uv0=uv;gl_Position=vec4(position.xy,.999,1.);}',fragmentShader:atmosphere(id,tri?triad:id===1?estuary:id===2?xiguanSun:id===3?pagodaLine:id===5?xiguanSun:id===6?bambooRiver:id===7?canal:id===8?alpine:id===10?canal:id===12?moonGarden:id===13?bambooRiver:id===14?canal:id===15?alpine:id===16?shrine:id===17?mapleLake:id===18?storm:id===19?inkBasin:id===20?moonDrawLake:!next?sky:id===21?tileRoofs:id===22?dawnTide:id===23?harbour:id===24?silverPool:id===25?cloudburst:id===26?xiguanSun:id===27?marketHall:sky),depthWrite:false})))
 bg.renderOrder=-1;scene.add(bg,new T.HemisphereLight(0xfff6e6,0xd9a184,1.37))
 const key=new T.DirectionalLight(0xffedd8,2.06);key.position.set(-3,6,4);scene.add(key)
 let seed=input.seed|0
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 lightPass(id,scene,own,U,list)
 const animateSet=special?()=>{}:motif(id,scene,own,random,list,low)
 const contacts=special?null:gardenTools(scene,own,random)
 const particles=own(new T.BufferGeometry()),a=[]
 for(let i=0;i<(low?32:160);i++)a.push(random(),random(),random())
 particles.setAttribute('position',new T.Float32BufferAttribute(a,3))
 const slots=list.map((n,i)=>{
 const k=tri?n-31:i,node=new ccm.Node(id===14?['East','South','West','North'][n-27]:tri?['Sun','Moon','Stars'][k]:'Slot'+i);root.addChild(node)
 const mesh=id===21?new T.Group():tile(n),color=id===6?0xcaff96:tri?[0xffac32,0x54ffb4,0xadcfff][k]:0xffd496
 if(id===21){
 mesh.add(new T.Mesh(body,ivory),new T.Mesh(base,back))
 mesh.children[0].position.z=.325;mesh.children[1].position.z=-.975
 }
 if(special){scene.add(mesh);return {n,k,node,mesh}}
 const glow=own(new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{clock:U.time,tint:{value:new T.Color(color)},power:{value:0}},vertexShader:`uniform float clock;varying float l;void main(){float a=position.x*6.283+clock*.36;float r=.34+position.y*.49;l=.55+.45*sin(clock*5.+position.z*34.);gl_Position=projectionMatrix*modelViewMatrix*vec4(cos(a)*r,sin(a)*r,0.,1.);gl_PointSize=1.+position.z*4.;}`,fragmentShader:`uniform vec3 tint;uniform float power;varying float l;void main(){gl_FragColor=vec4(tint,l*power*(1.-smoothstep(.0,.5,length(gl_PointCoord-.5))));}`}))
 const dust=new T.Points(particles,glow),line=new T.Mesh(own(new T.BoxGeometry()),own(new T.MeshBasicMaterial({color,transparent:true})))
 const star=new T.Mesh(own(new T.OctahedronGeometry()),own(new T.MeshBasicMaterial({color})))
 scene.add(mesh,dust,line,star)
 const shadow=contacts.shadow(),f=i/Math.max(list.length-1,1)
 const start=[0,0,.05,.03,1.35*f,0,0,.47+.88*f,.02,.145*n,.04,.15+.4*k][id]??0
 dust.visible=tri||id===6
 return {n,k,node,mesh,dust,line,star,glow,shadow,start,pan:tri?k-1:2*i/Math.max(list.length-1,1)-1}
 })
 // Noise centre, resonance, attack, decay, overtone ratios, stereo travel
 const timbre=[
 [430,.56,.75,2.5,2.71,5.36,-.3],[233,2,.46,2.23,1.018,2.2,.93],[380,1,.14,1.82,2.42,5.75,-.45],
 [3880,.8,.12,2.33,3.01,6.82,.92],[1210,3,.09,1.32,1.99,3.03,-.53],[2170,1,.4,1.96,2.8,4.6,-.8],
 [860,.62,.17,2.65,1.51,3.73,.7],[134,1.3,.04,1.67,1.41,2.26,-.1],[2820,2,.24,2.47,2.09,5.21,.44],
 [1730,.72,.13,1.94,2.62,4.18,.49],[700,.7,.12,2.18,2.31,5.9,.88],[580,.74,.09,2.12,2.87,4.12,-.3],
 [1370,.82,.39,2.14,2.14,4.31,-.81],[2440,.6,.61,2.74,1.75,4.21,.82],[286,1,.58,2.49,2.77,5.41,-.5],
 [153,1.65,.26,2.34,2.36,4.08,.61],[1820,.63,.12,1.87,2.15,5.34,.68],[164,2.37,.94,3.11,1.035,2.06,-.7],
 [210,2.06,1.16,2.28,1.24,2.3,.14],[2220,.95,.18,1.98,2.23,4.78,.42],[395,1.13,.13,1.69,1.66,3.61,-.94],
 [326,.73,1.02,2.99,2.53,4.82,.77],[440,2.9,.17,2.37,1.012,3.15,-.87],[2980,2,.5,1.97,2.04,6.27,.96],
 [99,1.5,.84,2.44,1.32,2.27,.29],[1340,.58,.43,1.73,2.46,5.6,-.67],[690,.79,1.86,7.8,2.74,4.62,.45]
 ][id-1]
 const [band,resonance,attack,tail,partial,bright,travel]=timbre

 const backdrop=setPieces(id,scene,own,random)
 const finishArt=epilogue(id,scene,own,values,p)
 const audible=!loop
 if(audible){audio??=new AudioContext();audio.resume()}
 if(audible&&!tri && localStorage.mahjongQuiet!=="1"){
 const air=audio.createBufferSource(),noise=audio.createBuffer(1,Math.ceil(audio.sampleRate*(tail+.1)),audio.sampleRate)
 const samples=noise.getChannelData(0)
 for(let i=0;i<samples.length;i++)samples[i]=2*random()-1
 air.buffer=noise
 const filter=audio.createBiquadFilter(),wind=audio.createGain(),at=audio.currentTime
 filter.type="bandpass";filter.frequency.value=band;filter.Q.value=resonance
 wind.gain.setValueAtTime(.008,at);wind.gain.linearRampToValueAtTime(.035,at+attack);wind.gain.exponentialRampToValueAtTime(.0001,at+tail)
 const pan=audio.createStereoPanner()
 pan.pan.setValueAtTime(-travel,at);pan.pan.linearRampToValueAtTime(travel,at+tail)
 if(id===13){pan.pan.setValueAtTime(.82,at);pan.pan.linearRampToValueAtTime(.05,at+1.55)}
 if(id===12){wind.gain.cancelScheduledValues(at);wind.gain.setValueAtTime(.038,at);wind.gain.exponentialRampToValueAtTime(.009,at+.19);wind.gain.exponentialRampToValueAtTime(.0001,at+2.12)}
 air.connect(filter).connect(wind).connect(pan).connect(audio.destination);air.start();voices.push(air)
 }
 function tone(freq,pan,len,hit=false){
 if(!audible||localStorage.mahjongQuiet==="1")return
 for(const ratio of [1,partial,bright]){
 const v=audio.createOscillator(),gain=audio.createGain(),pos=audio.createStereoPanner(),now=audio.currentTime
 pos.pan.value=pan*.8;v.frequency.value=freq*ratio;if(hit)v.frequency.exponentialRampToValueAtTime(45,now+.16)
 gain.gain.setValueAtTime((tri?.09:id===12?.008:.035)/ratio,now);gain.gain.exponentialRampToValueAtTime(.0001,now+len)
 v.connect(gain).connect(pos).connect(audio.destination);v.start();v.stop(now+len);voices.push(v)
 }}
 const bamboo=id===6?slots.filter(o=>(!p.suitedIndices||p.suitedIndices.includes(o.k))&&o.n>=18&&o.n<27).reverse():[]
 const beads=[]
 handle.targets=bamboo.map(o=>o.k)
 let leaf

 if(bamboo.length){
  leaf=new T.Mesh(own(new T.SphereGeometry(1,24,12)),own(new T.MeshPhongMaterial({color:0x569861,shininess:28})))
  leaf.scale.set(.103,.016,.009);leaf.rotation.z=-.44;scene.add(leaf)
  const geo=own(new T.SphereGeometry(1,18,12)),glass=own(new T.MeshPhongMaterial({color:0x9fead6,shininess:96,specular:0xffffff,transparent:true,opacity:.87}))
  for(let i=0;i<4;i++){const bead=new T.Mesh(geo,glass);beads.push(bead);scene.add(bead)}
  for(const o of bamboo){
   o.inks=[]
   for(const m of o.mesh.children)if(m.material.color.getHex()===green){
    m.material=own(m.material.clone());o.inks.push(m.material)
    m.material.onBeforeCompile=sh=>{
     sh.uniforms.front=m.material.userData.front={value:-4}
     sh.vertexShader='varying float height;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nheight=position.y;')
     sh.fragmentShader='uniform float front; varying float height;\n'+sh.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance*=1.-smoothstep(front-.5,front,height);')
    }
   }
  }
 }
 const update=special?.({scene,slots,own,random,p,tone,handle,U})
 let w=0,h=0,hit=false
 function draw(now){
 if(closed)return
 if(handle.speed===0&&handle.stats?.time===elapsed){last=now;raf=requestAnimationFrame(draw);return}
 if(next&&loop&&document.hidden){last=0;raf=requestAnimationFrame(draw);return}
 try{
 if(last)elapsed+=Math.min((now-last)*.001,loop?.125:.5)*handle.speed
 last=now
 const duration=durations[id-1],t=loop?elapsed%duration:elapsed
 if(t>=duration)return end('done')
 const W=innerWidth,H=innerHeight;if(w!==W||h!==H){w=W;h=H;renderer.setPixelRatio(low?1:Math.min(2,devicePixelRatio));renderer.setSize(w,h,false);camera.right=w/h/2;camera.left=-camera.right;camera.updateProjectionMatrix()}
 animateSet(t,input.reducedMotion,w/h)
 const ratio=w/h,u=id===9?Math.min(.166,ratio*.098):id===1?Math.min(.19,ratio*.65):tri?Math.min(.312,ratio*.236):id===4?Math.min(.206,ratio*1.04/list.length):Math.min(([2,5,8,10].includes(id)?.266:.19),ratio*1.06/list.length)
 U.aspect.value=ratio;U.time.value=input.reducedMotion?duration*.84:t;U.unit.value=u
 box.style.opacity=String(id===21?1:loop?.22:clamp(Math.min(t*9,(duration-t)*(next&&id===26?2:6))))
 if(special)update(t,ratio,input.reducedMotion);else{
 if([4,6,11].includes(id)&&t>=(id===6?.61:tri?1.55:2.1)&&!hit){tone(tri?174:1320,0,.39,tri);hit=true}
 for(const o of slots){
 const {k,node,mesh,dust,line,star,glow}=o,f=tri?k/2:(k+.5)/list.length,dt=t-o.start,b=clamp((dt-.06)*2.2),rise=input.reducedMotion?1:1-(1-b)**3
 const cue=[0,.78,.83+.11*Math.min(k>>1,(list.length-1-k)>>1),1.3+.92*f,o.start,.95,.61,1.66+.88*f,.85+.12*(k>>2),.145*o.n,.44+1.37*f,o.start][id]
 if(id!==6&&t>=cue&&!o.sounded){
 const hz=[0,287,610,726+117*f,1140+446*f,573,0,385,116,923+257*f,683,tri?[146,740,1568][k]:0][id]
 if((id!==2||!(k%2))&&(id!==8||!(k%4))&&(id!==7||!k))tone(hz,o.pan,tri?.78:id===1?1.86:id===8?.7:.22,id===8)
 o.sounded=true}
 const x=tri?(k-1)*1.21*u:(f-.5)*Math.min(ratio*.89,list.length*u*.84),y=tri?.008+(k===1?.15:0)*u:-.19+.45*f+.028*Math.sin(pi*f)
 const pulse=input.reducedMotion?0:Math.sin(pi*clamp((t-(tri?1.55:2.1))/.5))
 node.setPosition(x,y-(1-rise)*u*.73+(!tri&&k===win?.45*u*pulse:0),tri?.12*u*pulse:0)
 mesh.visible=dt>=.06;mesh.position.copy(node.position);mesh.rotation.set(-.09,(1-rise)*pi*.82+(f-.5)*-.46,tri?(.5-f)*.48:.11)
 mesh.scale.setScalar(u/4.85*(tri?1+.12*pulse:1))
 if(id!==4&&id!==11){
 const time=input.reducedMotion?1.5:t, a=f*2*pi, arc=clamp(dt/.72), wave=Math.sin(6*time+5*f)
 let px=(f-.5)*Math.min(ratio*.82,list.length*u*.99),py=-.06,upright=.13
 if(id===1){
 const k=clamp((time-.06)/.72)
 py=-.235+u*1.54*(.95+.06*Math.sin(pi*clamp((time-.78)/.24)))+.35*(1-k)*(1-k)
 px+=Math.min(.19,.17*ratio)*3*k*(1-k)
 mesh.rotation.z=.28*(1-k)
 }
 if(id===2){
 const j=Math.floor(k/2),pairs=Math.ceil(list.length/2),edge=Math.min(j,pairs-1-j)
 py+=.041*Math.sin(pi*clamp((time-.83-edge*.11)/.35))
 px+=(k%2?-1:1)*u*(.04+.03*clamp((time-1.63)*8))
 }
 if(id===5)py-=.03*u*Math.sin(pi*clamp((time-.95)/.27))
 if(id===7){
 const q=clamp((time-.55-f*.88)/1.11)
 px=px*q+(1-q)*(.18*Math.sin(5.7*q)-.27);py+=.35*(1-q);mesh.rotation.z+=.27*Math.cos(6*q)*(1-q)
 }
 if(id===3){py+=.06*f;upright+=.07*Math.sin(pi*clamp((time-1.3-f*.92)/.10))}
 if(id===7){const q=clamp((time-.55-f*.88)/1.11),lock=clamp((q-.8)*5)
 const slot=p.targetSlots?.[k]
 const endX=slot?slot.x*ratio:(f-.5)*Math.min(ratio*.82,list.length*u*.99)
 const endY=slot?slot.y:-.24
 px=endX+(1-q)*Math.min(ratio,.97)*.088*Math.sin(q*pi*2)
 py=endY+(1-q)*.415+.038*Math.sin(f*6)*(1-q)
 
 upright=.55*(1-lock);mesh.rotation.z*=1-lock;mesh.visible=time>=.55+f*.88}
 if(id===8){mesh.rotation.z=0;const j=Math.floor(k/4);py-=.11;py+=.18*(1-clamp((time-.6-j*.12)/.25))**2}
 if(id===8||id===15||id===21){const cols=Math.ceil(list.length/2),row=+(k>=cols),count=row?list.length-cols:cols;px=(k%cols-(count-1)/2)*u*.85;py+=row?-.04:.18}
 if(id===10||id===13){py+=.053*Math.sin(k*7);upright=.8;mesh.rotation.z+=Math.sin(k*5)*.33}
 if(id===14){const wind=(o.n-27)*pi/2;px=-Math.cos(wind)*u*1.45;py+=Math.sin(wind)*u*1.04}
 if(id===19&&k>0&&k<list.length-1){px=.29*Math.cos(a+time*2);py=.21*Math.sin(a+time*2)}
 if(id===20||id===24)py+=.15*(1-clamp((time-1.5)*3))
 if(id===21)py+=.16*4*arc*(1-arc)
 if(id===22){py+=.058*wave;upright=.23*wave}
 if(id===17)py+=.06*Math.exp(-80*(f-Math.abs(1-time*.9))**2)
 if(id===9){
 const repeats=list.slice(0,k).filter(n=>n===o.n).length
 px=((o.n%9)-4)*.157*Math.min(1,ratio/1.59)
 py+=.085*Math.sin(pi*(o.n+.5)/9)+repeats*u*1.01
 }
 if(id===9)py+=.019*Math.sin(pi*clamp((time-1.16-o.n*.048)/.27))
 if(id===23&&k===win)py+=.14*rise
 if(id===25&&k===win)py+=.14*(1-arc)
 if(id===26)px+=.24*(1-arc)
 if(id===9)mesh.rotation.z=0
 if(id===3||id===6||id===2)mesh.rotation.z=0
 if(id===3||id===6)mesh.rotation.y=0
 node.setPosition(px,py+([2,5,6,10].includes(id)?(1-rise)*.17:0),0);mesh.position.copy(node.position)
 mesh.rotation.x=-upright;mesh.rotation.y=id===21?pi:id===7?.41*Math.cos(5.7*arc)*(1-clamp((time-.55-f*.88)/1.11)):(.5-f)*.66
 mesh.scale.setScalar(u/4.85*(id===1||id===24?1.54:id===7?.22+.78*clamp((time-.55-f*.88)/1.11):1))
 }
 const size=mesh.scale.x*4.85
 o.shadow.visible=mesh.visible&&id!==4&&id!==11
 o.shadow.position.set(mesh.position.x,id===1?-.235:mesh.position.y-.47*size,-.17)
 o.shadow.scale.set(size*(id===1?1-.51*clamp(t/.78):.59),.115*size,1)
 dust.position.set(mesh.position.x,mesh.position.y+(tri?.42:.82)*u,-.6);dust.scale.setScalar(u*(tri?1:.29));glow.uniforms.power.value=clamp(dt*6)
 star.visible=line.visible=id===4&&dt>=0;star.position.set(x,y+.94*u,-.3);star.scale.set(.045*u,.096*u,.04*u)
 const top=mesh.position.y+.47*u,len=Math.max(0,star.position.y-top)*(1-clamp((dt-.65)*3))
 line.scale.set(.0015,len,.001);line.position.set(x,star.position.y-len/2,-.25)
 }
 if(bamboo.length){
  const anchor=bamboo[0].mesh.position,fall=clamp((t-.35)/.26),split=clamp((t-.61)/.46)
  leaf.position.set(anchor.x-.086,anchor.y+.48*u+.36,.29)
  leaf.visible=t<.75&&!input.reducedMotion
  beads.forEach((m,i)=>{
   m.visible=!input.reducedMotion&&(i?t>=.61&&split<1:t<.61)
   m.scale.setScalar((i?.009*(1-split):.017))
   m.position.set(anchor.x+(i?(i-2)*u*.42*split:0),anchor.y+.48*u+(i?-.12*split+.03*Math.sin(pi*split):.31*(1-fall*fall)),.31)
  })
  for(const o of slots){
   const j=bamboo.indexOf(o),d=t-.65-j*1.09/Math.max(1,bamboo.length-1)
   o.dust.visible=j>=0&&d>=0&&d<.52&&!input.reducedMotion
   o.dust.position.y=o.mesh.position.y+.12*u;o.dust.geometry.setDrawRange(0,low?8:24)
   if(j<0)continue
   if(d>=0&&!o.sounded){tone(810+j*31,o.pan,.082);o.sounded=true}
   for(const m of o.inks){m.emissive.setRGB(.12,.93,.31);if(m.userData.front)m.userData.front.value=input.reducedMotion?4:-3+7*clamp(d/.35)}
  }
 }
 }
 backdrop(input.reducedMotion?duration*.85:t,ratio);finishArt(input.reducedMotion?durations[id-1]*.83:t);renderer.render(scene,camera);handle.stats={bindings:slots.map(o=>[o.node.name,o.n]),voices:voices.length,calls:renderer.info.render.calls,time:t,pool:cache.size}
 raf=requestAnimationFrame(draw)
 }catch(e){console.error(e);end('failed')}}
 raf=requestAnimationFrame(draw)
 }catch(e){console.warn(String(e));end('failed')}
 return handle}
 const labels=["云门落子", "雨阁游龙", "江塔传灯", "星河引牌", "金鸡报晓", "竹露鸣翠", "画卷行舟", "旌旗列阵", "九盏莲灯", "花牌入雕", "日月三元", "花影独坐", "翡翠听泉", "四风轮转", "云海初照", "古殿钟鸣", "枫塔映秋", "苍龙逐珠", "墨海归墟", "月下捞牌", "夜行暗阵", "群仙踏浪", "莲灯过港", "孤钩钓月", "雷动牌山", "早茶开局", "茶楼候局"]
 function preview(id){
  if(id!==11)return {finished:Promise.resolve('disabled'),skip(){},cancel(){},stats:{},speed:1,step(){}}
 const values=({12:[0,1,2,3,4,5,9,10,11,18,19,20,7,7],13:[18,18,19,20,22,23,24,25],10:[34,35,36,37],22:[38,39,40,41],1:[31],2:[0,0,8,8,16,16],5:[18],6:[19,20,21,22,23,24],9:[0,1,2,3,4,5,6,7,8],11:[31,32,33],14:[27,28,29,30],19:[27,28,29,30,31,32],20:[16],21:[],24:[20],26:[31]})[id]||[0,1,2,12,13,14,20,21]
 return play({effectId:'FX'+String(id).padStart(2,'0'),eventId:crypto.randomUUID(),seed:481,quality:innerWidth<600?'low':'high',reducedMotion:matchMedia('(prefers-reduced-motion:reduce)').matches,params:id===21?{next:true,backAnchors:[{x:-.193,y:-.251,count:3},{x:.193,y:-.251,count:3},{x:-.16,y:-.099,count:3},{x:.16,y:-.099,count:3}]}:id===27?{next:true}:id===11?{dragonSlots:values}:{next:true,orderedTiles:values,flowerPairs:values.map((flower,slot)=>({flower,slot,role:['梅','兰','菊','竹'][slot]})),focusTile:values[0],impact:{x:0,y:-.113},intensity:.69,dealerAnchor:{x:-.178,y:-.194},tileAnchors:values.map((n,k)=>({k,x:((k+.5)/values.length-.5)*.776})),pearlGroups:[[0,1],[2,3],[4,5],[6,7]],hero:4,left:0,right:values.length-1,winTileId:values[Math.floor(values.length/2)],waterPoint:{x:.22,y:-.145},target:{x:.29,y:-.27},rowSlots:{back:[0,1,2,3],front:[4,5,6,7],hero:5},bellAnchor:{x:.356,y:.437},groupAnchors:[{x:-.13,y:-.087,indices:[0,1,2,3]},{x:.12,y:-.28,indices:[4,5,6,7]}],focusIndex:values.length-1,tileIndices:[0,2,3,5,7],windMap:{East:27,South:28,West:29,North:30},winningIndex:Math.floor(values.length/2)}})
 }
 Object.assign(window,{FxService:{preview,labels,durations,controllers:Object.freeze(controllers),play,get active(){return current}}})
})()
