/* Teams: [id, school/city, nickname, primary, secondary, rating]. Edit freely. */
const HS_RAW = [
 ['pr','Pine-Richland','Rams','#0b6b3a','#ffffff',95],
 ['na','North Allegheny','Tigers','#17171a','#f2b71f',92],
 ['fc','Fox Chapel','Foxes','#b5121b','#ffffff',88],
 ['nc','North Catholic','Trojans','#a3151f','#f5b81c',86],
 ['fre','Freeport','Yellowjackets','#1f2f86','#f7cf2d',83],
 ['hi','Highlands','Golden Rams','#4a2c17','#d9a93a',79],
 ['bu','Burrell','Buccaneers','#14234a','#ffffff',72],
 ['dl','Deer Lakes','Lancers','#0f6b35','#f3d02c',65],
 ['kn','Knoch','Knights','#1b2a55','#cbb06a',66],
 ['va','Valley','Vikings','#1a1a1c','#c9b15c',56]];
const HS_STATE_RAW = [
 ['mcd','Bishop McDevitt','Crusaders','#16348c','#f2c230',93],
 ['sjp','St. Joseph\u2019s Prep','Hawks','#8a1538','#a9adb3',97],
 ['lsc','La Salle College','Explorers','#0b2a6b','#d4a62a',92],
 ['awd','Archbishop Wood','Vikings','#0a3d8f','#f2c230',91],
 ['imh','Imhotep Charter','Panthers','#4a1f7a','#f1c400',90],
 ['soc','Southern Columbia','Tigers','#e35205','#141414',94],
 ['cuv','Cumberland Valley','Eagles','#a6192e','#1b2a55',89],
 ['stc','State College','Little Lions','#0b2346','#ffffff',88],
 ['gav','Garnet Valley','Jaguars','#7a1f2b','#c9a24a',89],
 ['ptsa','Pittston Area','Patriots','#002d72','#c8102e',87],
 ['cpr','Cathedral Prep','Ramblers','#1d3c6e','#ffffff',88],
 ['bwk','Berwick','Bulldogs','#1d2d6b','#f2c230',86],
 ['pkl','Parkland','Trojans','#0f5a32','#ffd200',89],
 ['mhc','Manheim Central','Barons','#a6192e','#141414',87],
 ['hbg','Harrisburg','Cougars','#4b2683','#d4a62a',91]];
const COLLEGE_RAW = {
 'SEC':[['ala','Alabama','Crimson Tide','#9e1b32','#ffffff',93],['ark','Arkansas','Razorbacks','#9d2235','#ffffff',76],['aub','Auburn','Tigers','#0c2340','#e87722',82],['fla','Florida','Gators','#0021a5','#fa4616',83],['uga','Georgia','Bulldogs','#ba0c2f','#ffffff',95],['uk','Kentucky','Wildcats','#0033a0','#ffffff',75],['lsu','LSU','Tigers','#461d7c','#fdd023',90],['msst','Mississippi State','Bulldogs','#660000','#ffffff',74],['mizz','Missouri','Tigers','#1a1a1a','#f1b82d',83],['ou','Oklahoma','Sooners','#841617','#fdf9d8',88],['miss','Ole Miss','Rebels','#14213d','#ce1126',90],['scar','South Carolina','Gamecocks','#73000a','#ffffff',80],['tenn','Tennessee','Volunteers','#ff8200','#ffffff',87],['tex','Texas','Longhorns','#bf5700','#ffffff',94],['tamu','Texas A&M','Aggies','#500000','#ffffff',90],['van','Vanderbilt','Commodores','#1c1c1c','#cfae70',83]],
 'Big Ten':[['ill','Illinois','Fighting Illini','#13294b','#e84a27',82],['ind','Indiana','Hoosiers','#990000','#f3ecdf',93],['iowa','Iowa','Hawkeyes','#161616','#ffcd00',84],['umd','Maryland','Terrapins','#e03a3e','#ffd520',74],['mich','Michigan','Wolverines','#00274c','#ffcb05',90],['msu','Michigan State','Spartans','#18453b','#ffffff',76],['minn','Minnesota','Golden Gophers','#7a0019','#ffcc33',79],['neb','Nebraska','Cornhuskers','#e41c38','#fdf2d9',82],['nw','Northwestern','Wildcats','#4e2a84','#ffffff',74],['osu','Ohio State','Buckeyes','#bb0000','#b0b7bc',97],['ore','Oregon','Ducks','#154733','#fee123',94],['psu','Penn State','Nittany Lions','#041e42','#ffffff',90],['pur','Purdue','Boilermakers','#1b1b1b','#cfb991',68],['rut','Rutgers','Scarlet Knights','#cc0033','#ffffff',74],['ucla','UCLA','Bruins','#2d68c4','#f2a900',75],['usc','USC','Trojans','#990000','#ffc72c',89],['wash','Washington','Huskies','#4b2e83','#e8d3a2',85],['wis','Wisconsin','Badgers','#c5050c','#ffffff',77]],
 'ACC':[['bc','Boston College','Eagles','#8a100b','#c8b273',70],['cal','California','Golden Bears','#003262','#fdb515',76],['clem','Clemson','Tigers','#f56600','#522d80',86],['duke','Duke','Blue Devils','#003087','#ffffff',80],['fsu','Florida State','Seminoles','#782f40','#ceb888',81],['gt','Georgia Tech','Yellow Jackets','#003057','#c9b675',83],['lou','Louisville','Cardinals','#ad0000','#fdb913',84],['mia','Miami','Hurricanes','#00502f','#f47321',92],['ncst','NC State','Wolfpack','#cc0000','#ffffff',79],['unc','North Carolina','Tar Heels','#7bafd4','#13294b',74],['pitt','Pitt','Panthers','#003594','#ffb81c',83],['smu','SMU','Mustangs','#0033a0','#c8102e',86],['stan','Stanford','Cardinal','#8c1515','#ffffff',69],['syr','Syracuse','Orange','#d44500','#000e54',72],['uva','Virginia','Cavaliers','#232d4b','#f84c1e',82],['vt','Virginia Tech','Hokies','#630031','#cf4420',78],['wake','Wake Forest','Demon Deacons','#1a1a1a','#cfb53b',76]],
 'Big 12':[['ariz','Arizona','Wildcats','#0c234b','#ab0520',82],['asu','Arizona State','Sun Devils','#8c1d40','#ffc627',85],['bay','Baylor','Bears','#154734','#ffb81c',78],['byu','BYU','Cougars','#002e5d','#ffffff',89],['cin','Cincinnati','Bearcats','#1a1a1a','#e00122',78],['colo','Colorado','Buffaloes','#1c1c1c','#cfb87c',74],['hou','Houston','Cougars','#c8102e','#ffffff',83],['isu','Iowa State','Cyclones','#c8102e','#f1be48',80],['ku','Kansas','Jayhawks','#0051ba','#e8000d',76],['ksu','Kansas State','Wildcats','#512888','#d1d1d1',81],['okst','Oklahoma State','Cowboys','#1b1b1b','#ff7300',70],['tcu','TCU','Horned Frogs','#4d1979','#ffffff',82],['ttu','Texas Tech','Red Raiders','#1b1b1b','#cc0000',91],['ucf','UCF','Knights','#1a1a1a','#cbb677',75],['utah','Utah','Utes','#cc0000','#ffffff',88],['wvu','West Virginia','Mountaineers','#002855','#eaaa00',76]],
 'Pac-12':[['boise','Boise State','Broncos','#0033a0','#d64309',82],['csu','Colorado State','Rams','#1e4d2b','#c8c372',68],['fres','Fresno State','Bulldogs','#db0032','#002e6d',73],['orst','Oregon State','Beavers','#1b1b1b','#dc4405',68],['sdsu','San Diego State','Aztecs','#1b1b1b','#c41230',77],['txst','Texas State','Bobcats','#501214','#b79962',74],['usu','Utah State','Aggies','#0f2439','#ffffff',71],['wsu','Washington State','Cougars','#981e32','#d5dadd',73]],
 'American':[['army','Army','Black Knights','#1b1b1b','#d4bf91',77],['clt','Charlotte','49ers','#005035','#b3a369',58],['ecu','East Carolina','Pirates','#592a8a','#fdc82f',73],['fau','Florida Atlantic','Owls','#003366','#cc0000',64],['mem','Memphis','Tigers','#003087','#a7a8aa',77],['navy','Navy','Midshipmen','#00205b','#c5b783',78],['unt','North Texas','Mean Green','#00853e','#ffffff',76],['rice','Rice','Owls','#00205b','#c1c6c8',61],['usf','South Florida','Bulls','#006747','#cfc493',78],['tem','Temple','Owls','#9d2235','#ffffff',66],['tul','Tulane','Green Wave','#006747','#418fde',79],['tlsa','Tulsa','Golden Hurricane','#002d72','#c8102e',62],['uab','UAB','Blazers','#1e6b52','#f4c300',61],['utsa','UTSA','Roadrunners','#0c2340','#f15a22',74]],
 'Independent':[['nd','Notre Dame','Fighting Irish','#0c2340','#c99700',94]]};
const PRO_RAW = {
 'AFC East':[['buf','Buffalo','Bills','#00338d','#c60c30',92],['miad','Miami','Dolphins','#008e97','#fc4c02',76],['ne','New England','Patriots','#002244','#c60c30',90],['nyj','New York','Jets','#125740','#ffffff',71]],
 'AFC North':[['bal','Baltimore','Ravens','#241773','#c9a63c',87],['cinb','Cincinnati','Bengals','#1a1a1a','#fb4f14',82],['cle','Cleveland','Browns','#311d00','#ff3c00',72],['pit','Pittsburgh','Steelers','#141414','#ffb612',84]],
 'AFC South':[['houx','Houston','Texans','#03202f','#a71930',88],['indc','Indianapolis','Colts','#002c5f','#ffffff',83],['jax','Jacksonville','Jaguars','#006778','#d7a22a',87],['ten','Tennessee','Titans','#0c2340','#4b92db',71]],
 'AFC West':[['den','Denver','Broncos','#002244','#fb4f14',91],['kc','Kansas City','Chiefs','#e31837','#ffb81c',88],['lv','Las Vegas','Raiders','#141414','#a5acaf',71],['lac','Los Angeles','Chargers','#0080c6','#ffc20e',87]],
 'NFC East':[['dal','Dallas','Cowboys','#041e42','#b0b7bc',82],['nyg','New York','Giants','#0b2265','#c8102e',76],['phi','Philadelphia','Eagles','#004c54','#a5acaf',89],['was','Washington','Commanders','#5a1414','#ffb612',79]],
 'NFC North':[['chi','Chicago','Bears','#0b162a','#e64100',87],['det','Detroit','Lions','#0076b6','#b0b7bc',88],['gb','Green Bay','Packers','#203731','#ffb612',87],['min','Minnesota','Vikings','#4f2683','#ffc62f',82]],
 'NFC South':[['atl','Atlanta','Falcons','#a71930','#141414',79],['car','Carolina','Panthers','#0085ca','#101820',79],['no','New Orleans','Saints','#141414','#d3bc8d',76],['tb','Tampa Bay','Buccaneers','#b20a0a','#d6cfc4',81]],
 'NFC West':[['ari','Arizona','Cardinals','#97233f','#ffffff',72],['lar','Los Angeles','Rams','#003594','#ffd100',91],['sf','San Francisco','49ers','#aa0000','#c9a86a',88],['sea','Seattle','Seahawks','#002244','#69be28',93]]};
const mk=(r,stage,conf)=>({id:r[0],city:r[1],nick:r[2],p:r[3],s:r[4],rat:r[5],stage,conf,name:stage==='pro'?r[1]+' '+r[2]:r[1]});
const TEAMS={};
HS_RAW.forEach(r=>TEAMS[r[0]]=mk(r,'hs','WPIAL'));
HS_STATE_RAW.forEach(r=>TEAMS[r[0]]=mk(r,'hs','PIAA'));
for(const c in COLLEGE_RAW)COLLEGE_RAW[c].forEach(r=>TEAMS[r[0]]=mk(r,'col',c));
for(const c in PRO_RAW)PRO_RAW[c].forEach(r=>TEAMS[r[0]]=mk(r,'pro',c));
const HS_IDS=HS_RAW.map(r=>r[0]),PIAA_IDS=HS_STATE_RAW.map(r=>r[0]), COL_IDS=Object.values(COLLEGE_RAW).flat().map(r=>r[0]), PRO_IDS=Object.values(PRO_RAW).flat().map(r=>r[0]);

/* Positions. a = names of the five attributes, w = weights toward overall */
const POS={
 QB:{n:'Quarterback',side:'O',sk:'Arm',w:[1,1,4,1,3],d:'Read it, throw it, run when it breaks down.',num:7},
 RB:{n:'Running back',side:'O',sk:'Vision',w:[3,2,2,3,1],d:'Take the handoff. Juke, truck, gone.',num:22},
 WR:{n:'Wide receiver',side:'O',sk:'Hands',w:[3,1,3,3,1],d:'Win the route, time the catch, take it to the house.',num:1},
 TE:{n:'Tight end',side:'O',sk:'Hands',w:[2,3,3,1,2],d:'Big target over the middle. Hard to bring down.',num:88},
 DL:{n:'Edge rusher',side:'D',sk:'Rush',w:[2,3,3,2,1],d:'Beat your blocker and live in the backfield.',num:99},
 LB:{n:'Linebacker',side:'D',sk:'Tackle',w:[2,3,3,1,2],d:'Read run or pass, then hit something.',num:54},
 CB:{n:'Cornerback',side:'D',sk:'Ball skills',w:[3,1,3,3,1],d:'Stay in his pocket and jump the throw.',num:2},
 S:{n:'Safety',side:'D',sk:'Range',w:[3,2,3,1,2],d:'Last line. Roam deep and take the ball away.',num:21},
 K:{n:'Kicker',side:'K',sk:'Leg',w:[0,2,5,0,3],d:'Line it up in the wind with the game on it.',num:3}};
const attrNames=p=>['Speed','Strength',POS[p].sk,'Agility','Football IQ'];

const BRANDS=['Ironline Cleats','Voltade','Three Rivers Auto','Kingpin Headphones','Northside Barbers','Gridlock Apparel','Bolt Phones','Smokestack BBQ','Halo Watches','Outlast Fitness'];

/* Weekly moments. fx keys: spd str skl agi iq fame chem coach money gpa mor */
const EVENTS=[
 {s:'hs',t:'Student section wants you',b:'They need somebody to call the theme for Friday. The group chat is waiting.',o:[['Blackout. Everybody.',{fame:2,chem:1},'The bleachers looked like midnight. Loudest crowd of the year.'],['Leave me out, I’m locked in',{iq:1,coach:2},'Coach heard about it and nodded. That’s a speech, from him.']]},
 {s:'hs',t:'Chem test Friday morning',b:'You have a quiz at 8 and kickoff at 7. Only one of them has film.',o:[['Study tonight',{gpa:.2,mor:-2},'B plus. Your mom put it on the fridge.'],['Watch film tonight',{iq:1,gpa:-.2},'You knew every blitz. You did not know the periodic table.']]},
 {s:'hs',t:'A college coach is in the gym',b:'He is pretending to look at the trophy case. He is not looking at the trophy case.',o:[['Go introduce yourself',{fame:3},'Firm handshake. He wrote something down.'],['Keep lifting',{str:1},'He watched you finish the whole set.']]},
 {s:'hs',t:'Teammate is struggling',b:'Your backup dropped two balls and is sitting alone on the bus.',o:[['Sit with him',{chem:4},'He got a pick in practice the next day and pointed right at you.'],['Give him space',{chem:-1},'He figured it out. It took a while.']]},
 {s:'all',t:'Your clip went viral',b:'Somebody cut your best play to a drill beat. Two million views and climbing.',o:[['Repost with the crown',{fame:5,coach:-2},'The comments are split between genius and cocky.'],['Shout out the O-line',{fame:2,chem:3},'The linemen framed it. Seriously, it is in the locker room.']]},
 {s:'all',t:'Late-night craving',b:'The boys are heading for wings at 11 p.m. Practice is at 6.',o:[['One plate',{chem:3,mor:3,agi:-1},'Worth it. Mostly.'],['Lights out',{coach:2,spd:1},'You were the only one moving full speed at 6.']]},
 {s:'all',t:'Rival is talking',b:'Their captain posted your picture with a clown on it.',o:[['Post the scoreboard after',{fame:3,mor:4},'You typed nothing. You saved the draft.'],['Go back at him now',{fame:5,coach:-3},'The timeline ate for two days. Coach did not enjoy it.']]},
 {s:'all',t:'Extra reps',b:'The field lights are still on and nobody else is out there.',o:[['Work your craft',{skl:1,mor:-3},'One more. One more. One more.'],['Stretch and recover',{mor:5,agi:1},'Your hips have not felt like this since seventh grade.']]},
 {s:'col',t:'Collective dinner',b:'A booster has a steak, a contract and a lot of opinions.',o:[['Sign the deal',{money:18000,fame:1,iq:-1},'The steak was incredible. The commercial is less incredible.'],['Pass for now',{coach:3},'Your position coach says you will thank yourself.']]},
 {s:'col',t:'Finals week',b:'Compliance sent a reminder. In red.',o:[['Hit the library',{gpa:.3,mor:-2},'Dean’s list. Do not tell the locker room.'],['Get a tutor',{gpa:.15,mor:1},'Efficient. Painless. Passed.']]},
 {s:'col',t:'Pregame show is on campus',b:'They want you on set in front of the whole student body.',o:[['Go on set',{fame:6},'You picked your own team and did a backflip off the desk.'],['Send the walk-on',{chem:5},'He cried on national TV. Instant campus legend.']]},
 {s:'pro',t:'Rookie dinner',b:'The bill came. It has a comma in it. They are all looking at you.',o:[['Pay it',{money:-14000,chem:6},'They carried you out on their shoulders.'],['Split it',{chem:-3},'They did not forget. Your cleats are in the freezer.']]},
 {s:'pro',t:'Children’s hospital visit',b:'The team bus leaves on your only day off.',o:[['Go, and stay late',{fame:4,mor:5},'One kid has your jersey. He says you run funny.'],['Send signed gear',{fame:1},'They loved it. You kept thinking about it.']]},
 {s:'pro',t:'Record label calls',b:'They want you on a track. You have heard yourself sing.',o:[['Get in the booth',{fame:6,money:40000,coach:-2},'It charted in Finland.'],['Stay in the playbook',{iq:1,coach:2},'You found a tell in their left guard’s stance.']]},
 {s:'pro',t:'Investment pitch',b:'Your cousin’s friend has an app. It is like a car wash, but an app.',o:[['Put in $50K',{money:-50000,gamble:1},''],['Hard pass',{iq:1},'Smartest money you ever kept.']]}];
const PRESS=[
 {w:1,q:'Big win tonight. How much of that was you?',o:[['The guys up front did that. I just showed up.',{chem:4,fame:1,coach:2},'humble'],['When my number gets called, I deliver.',{fame:3},'confident'],['Honestly? Nobody in this league can check me.',{fame:6,chem:-2,coach:-2},'spicy']]},
 {w:1,q:'People are starting to call you the best at your position. Are you?',o:[['Ask me when I’m done playing.',{fame:2,coach:2},'humble'],['I believe that every snap.',{fame:3,mor:2},'confident'],['Starting to? Turn the film on.',{fame:5,coach:-2},'spicy']]},
 {w:0,q:'Tough one. What happened out there?',o:[['That one’s on me. I’ll be better.',{coach:4,chem:3},'humble'],['We’re one play away. We’ll see them again.',{mor:4,fame:1},'confident'],['Look at the flags. You tell me.',{fame:4,coach:-4},'spicy']]},
 {w:0,q:'Is there tension in that locker room after a loss like this?',o:[['None. That’s my family in there.',{chem:5},'humble'],['Good teams hold each other to it.',{chem:2,coach:1},'confident'],['Some guys need to want it more.',{fame:4,chem:-6},'spicy']]}];

/* Skills: three levels each, bought with points earned in games */
const SK={laser:['Laser','More zip, tighter windows downfield'],eyes:['Look them off','Fewer interceptions on bad throws'],ice:['Ice water','Better when it matters most'],burst:['Burst','Pull away after you beat a man'],deadleg:['Dead leg','Better odds on every cut'],freight:['Freight train','Better odds lowering the shoulder'],vision:['Vision','Better odds through the hole'],routes:['Route artist','Cleaner breaks, better double moves'],hands:['Strong hands','Better odds on every catch'],motor:['Motor','Better odds beating blocks'],closer:['Closer','Better odds finishing tackles'],strip:['Ball hunter','Better odds forcing fumbles'],mirror:['Mirror','Better odds sticking with your man'],hawk:['Ball hawk','Better odds on interceptions'],leg:['Big leg','2.5 more yards of range']};
const SKILLS={QB:['laser','eyes','ice','burst','deadleg'],RB:['vision','deadleg','freight','burst'],WR:['routes','hands','deadleg','burst'],TE:['routes','hands','freight','burst'],DL:['motor','closer','strip'],LB:['motor','closer','strip'],CB:['mirror','hawk','closer'],S:['mirror','hawk','closer'],K:['leg','ice']};

/* Rivalry games: louder crowd, more fame on the line */
const RIV=['na pr','bu fre','mich osu','ala aub','pitt wvu','pitt psu','army navy','ou tex','nd usc','fla uga','clem scar','miss msst','ore orst','ore wash','ariz asu','byu utah','iowa isu','ksu ku','ncst unc','uva vt','fla fsu','fsu mia','minn wis','ind pur','ucla usc','cal stan','lou uk','tamu tex','gt uga','ill nw','mich msu','wash wsu','okst ou','duke unc','lsu ala','bal pit','cle pit','cinb pit','chi gb','dal phi','dal was','kc lv','buf ne','sea sf','lar sf','atl no','nyg phi','ne nyj','den kc','det gb','gb min','den lv','buf kc','dal nyg'].map(x=>x.split(' '));
const isRiv=(a,b)=>RIV.some(r=>r.includes(a)&&r.includes(b));
