/* ALL EVENT CONTENT LIVES IN THIS FILE. The other files are only the look.

Add an event by adding one block to EVENTS. Only id, name and date are needed;
any section left out simply does not show, so details can be added over time.

{ id:'short-name', name:'Event name',
  date:'2027-04-10',            // or month:'2027-04' while the day is undecided
  time:'8:00 AM', checkIn:'7:30 AM', place:'CrossFit Viera', team:'Teams of 4',
  image:'img/event/main.webp', thumb:'img/event/square.webp',
  imageHasName:true,            // artwork already shows the event name
  theme:{bg:'#05060A', accent:'#FF2A3C', accent2:'#2A78FF', text:'#FFFFFF', pattern:'img/event/pattern.webp', font:'Montserrat'}, about:'Short description.',
  matt:{title:'Message from Matt', file:'video/name.mp4', poster:'video/name.jpg', text:'...'},
  workouts:[{name:'Workout 1', format:'20-min AMRAP', cap:'20:00',
    moves:[{n:'20', move:'Burpees', note:'Over the bar'}],
    notes:'How it runs', scaling:['...'], standards:['...'],
    videos:[{title:'Burpee standard', file:'video/name.mp4', poster:'video/name.jpg'}]}],
  workoutsHidden:true,          // shows "Workouts coming soon"
  course:{distance:'5 miles', image:'img/course.jpg', steps:['...'], videos:[...]},
  bring:['Water','Bike helmet'] }

A video uses file:'video/name.mp4', poster:'video/name.jpg' and plays in the page. */
const YEAR = 2027;
const EMBED_YOUTUBE = false; // turn on once the app is on its own web address
const SHOW_SAMPLE = false; // turn off before athletes get the app
const EVENTS = [
{id:"shield",
 name:"SHIELD",
 image:"img/shield/main.webp", thumb:"img/shield/square.webp", imageHasName:true,
 imageAlt:"SHIELD. Honoring First Responders and their families. A shield edged in red and blue light with an American flag inside.",
 theme:{bg:"#05060A", accent:"#FF2A3C", accent2:"#2A78FF", text:"#FFFFFF", pattern:"img/shield/pattern.webp", font:"Montserrat"},
 date:"2027-02-06",
 time:"8:30 AM",
 checkIn:"8:30 AM",
 place:"CrossFit Viera",
 team:"2-person teams, co-ed is fine",
 about:"Join us for SHIELD, the CFV CrossFit event dedicated to recognizing and supporting our local First Responders! Your participation helps us support our local First Responders and their families. Let's give back to those who risk it all for us daily.",
 workoutsHidden:true},

{id:"crossfit-open",
 name:"CrossFit Open",
 date:"2027-02-17",
 endDate:"2027-03-08",
 dateText:"February 17 to March 8",
 time:"Every Friday",
 place:"CrossFit Viera",
 about:"The CrossFit Open is a three-week, worldwide fitness competition that brings athletes of all skill levels together to challenge themselves, celebrate their progress, and be part of the global CrossFit community.",
 workoutsHidden:true},

{id:"eggmazing-race",
 name:"Eggmazing Race",
 image:"img/eggmazing-race/main.webp", thumb:"img/eggmazing-race/square.webp", imageHasName:true,
 imageAlt:"Eggmazing Race. Teams of 3, 4 events and a 12-mile bike ride. Three riders cross a hilltop at sunrise below the egg logo.",
 theme:{bg:"#0A0A3C", accent:"#FFD23F", accent2:"#B6E01E", text:"#FFFFFF", pattern:"img/eggmazing-race/pattern.webp", font:"Montserrat"},
 date:"2027-03-27",
 time:"8:00, 8:10, 8:20 and 8:30 AM",
 timeLabel:"Start times",
 checkIn:"7:45 AM",
 place:"Starts at CrossFit Viera, then a bike ride around Viera",
 team:"3-person teams",
 about:"Gather your teammates to kick off spring and take on the Eggmazing Race! 4 events and a 12-mile bike ride.",
 workoutsHidden:true,
 course:{"distance": "12-mile bike ride around Viera", "text": "Course map and ride-through video coming soon."}},

{id:"method-games",
 name:"Method Games",
 month:"2027-04",
 dateText:"April 10 or 17, to be confirmed",
 time:"7:30 AM",
 checkIn:"7:30 AM",
 place:"CrossFit Viera",
 team:"3-person teams, same sex",
 about:"A one-day team competition that celebrates the season, our fitness, and our community, with Maverick CrossFit joining us.\n\nTrain together.\nTest honestly.\nCelebrate the work.",
 workoutsHidden:true},

{id:"murph",
 name:"Murph",
 image:"img/murph/header.webp", thumb:"img/murph/square.webp", imageHasName:true,
 imageAlt:"Murph. Black-and-white portrait of Lt. Michael P. Murphy in front of a darkened American flag.",
 theme:{bg:"#090A0D", accent:"#B3262E", text:"#FFFFFF", hi:"#FFFFFF", card:"#14233F", cardline:"#33456A", pattern:"img/murph/pattern.webp", font:"Montserrat", head:"Saira"},
 date:"2027-05-29",
 time:"7:30 AM",
 checkIn:"7:00 AM",
 place:"CrossFit Viera",
 about:"Murph is a CrossFit Hero workout performed on Memorial Day weekend to honor Navy SEAL Lt. Michael P. Murphy and all those who have made the ultimate sacrifice in service to our country.",
 workouts:[
  {name:"Murph", format:"For time",
   moves:[{n:"1",move:"Mile run"},{n:"100",move:"Pull-ups"},{n:"200",move:"Push-ups"},{n:"300",move:"Air squats"},{n:"1",move:"Mile run"}],
   notes:"Rx: do the reps in this order, without breaking them into rounds, wearing a 20/14 lb vest."}],
 options:[
  {title:"Ways to break it up", text:"Same total reps. Every version starts and ends with a 1‑mile run.", cards:[
   {name:"2016 CF Games", parts:[["5 rounds of","20 pull-ups","40 push-ups","60 squats"]]},
   {name:"10 Rounder", parts:[["10 rounds of","10 pull-ups","20 push-ups","30 squats"]]},
   {name:"Cindy", parts:[["20 rounds of","5 pull-ups","10 push-ups","15 squats"]]},
   {name:"Push-Up Saver", parts:[["20 rounds of","5 push-ups","5 pull-ups","5 push-ups","15 squats"]]},
   {name:"Leg Saver", parts:[["15 rounds of","5 pull-ups","10 push-ups","20 squats"],["Then 5 rounds of","5 pull-ups","10 push-ups"]]},
   {name:"Mini Rounds", parts:[["33 rounds of","3 pull-ups","6 push-ups","9 squats"],["Then 1 round of","1 pull-up","2 push-ups","3 squats"]]}]},
  {title:"First time, or need to scale?", text:"Enjoy the experience. It's not about who can suffer the most. Pick the version that lets you keep moving.", cards:[
   {name:"Intermediate", parts:[["For time","1-mile run","50 pull-ups","100 push-ups","150 air squats","1-mile run"]]},
   {name:"Beginner", parts:[["Start with","800-meter run"],["10 rounds of","5 ring rows","10 push-ups","15 air squats"],["Finish with","800-meter run"]]}]},
  {title:"Thinking about a vest?", text:"You should have:", list:["Unassisted pull-ups and push-ups","A decent to strong pace on the run","The ability to keep the workout moving as intended"]}]},

{id:"beach-workout",
 name:"Beach Workout",
 image:"img/beach-workout/main.webp", thumb:"img/beach-workout/square.webp", imageHasName:true,
 imageAlt:"Beach Workout. Fun in the Sun, Sand and Water! A cartoon shark, turtle and octopus work out on the beach.",
 theme:{bg:"#0B2545", accent:"#FFC93C", accent2:"#12A5B0", text:"#FFFFFF", pattern:"img/beach-workout/pattern.webp", font:"Montserrat", head:"Luckiest", case:"uppercase"},
 date:"2027-06-12",
 time:"8:00 AM",
 checkIn:"8:00 AM",
 place:"Patrick Space Force Base \"Beach House\"",
 team:"3-person teams",
 about:"Grab your team of 3 and take on the sand and water in this fun CrossFit workout. Beach party festivities follow the workout, so bring some games, drinks and the family!",
 workoutsHidden:true},

{id:"stars-vs-stripes",
 name:"Stars vs Stripes",
 image:"img/stars-vs-stripes/main.webp", thumb:"img/stars-vs-stripes/square.webp", imageHasName:true,
 imageAlt:"Stars vs Stripes. Uncle Sam points at you between a blue eagle for Team Stars and a red eagle for Team Stripes.",
 theme:{bg:"#0A1A3C", accent:"#C8202F", accent2:"#FFFFFF", text:"#FFFFFF", hi:"#FFC845", pattern:"img/stars-vs-stripes/pattern.webp", font:"Montserrat", head:"Alfa Slab"},
 sides:[{name:"Team Stars", color:"#1B3F9C"}, {name:"Team Stripes", color:"#C8202F"}],
 date:"2027-07-03",
 time:"8:30 AM",
 checkIn:"8:00 AM",
 place:"CrossFit Viera",
 team:"3-person teams",
 about:"Get ready to celebrate America's birthday with sweat, grit, and glory at our Stars vs Stripes CrossFit Event! Show your American spirit, honor the land of the free, and prove your team has what it takes to dominate!",
 how:["Form a team of three and sign up together.", "We'll place your trio on a super team: Team Stars (Blue) or Team Stripes (Red).", "Compete for ultimate bragging rights in a patriotic clash that'll light up the gym like fireworks!"],
 workoutsHidden:true},

{id:"labor-day-workout",
 name:"Labor Day Workout",
 date:"2027-09-04",
 time:"8:30 AM",
 checkIn:"8:00 AM",
 place:"CrossFit Viera",
 team:"3-person teams",
 about:"HARD WORK IS COMING! Grab two people you want to suffer and have some fun with and get your team together!",
 workoutsHidden:true},

{id:"halloween-workout",
 name:"Halloween Workout",
 date:"2027-10-23",
 time:"6:30 PM",
 checkIn:"6:00 PM",
 place:"CrossFit Viera",
 team:"3-person teams",
 about:"Come enjoy the ghostly evening with teammates and friends and see what CFV has put together for a Halloween workout thrill! Costumes required! Halloween block party follows the workout, so come prepared for a night of fun.",
 workoutsHidden:true},

{id:"friendsgiving",
 name:"Friendsgiving",
 date:"2027-11-13",
 time:"6:00 PM",
 place:"CrossFit Viera",
 about:"Come enjoy the transformation of CrossFit Viera into a warm evening of giving thanks to this amazing community. Sign-up sheets will be at the desk for food to bring for all."},

{id:"winter-workout",
 name:"Winter Workout",
 date:"2027-12-11",
 time:"8:30 AM",
 checkIn:"8:00 AM",
 place:"CrossFit Viera",
 team:"3-person teams",
 about:"Let's wrap up the final event of the year with some holiday cheer!",
 workoutsHidden:true},

{id:"christmas-party",
 name:"CFV's Christmas Party!",
 date:"2027-12-18",
 time:"Evening, time to be announced",
 place:"To be announced",
 about:"A night to gather away from the gym and workouts. Let's trade in the workout clothes for something a bit more fancy. Come out and enjoy some drinks and great company and celebrate everything we've accomplished in 2027!"}
];

/* Layout example only. Not a real event. Delete once real events are in. */
const SAMPLE = {
  id:'sample', sample:true, name:'Your event name', dateText:'Day and date', time:'Start time', checkIn:'Check-in time',
  place:'Location', team:'Team size',
  about:'A short description of the event goes here: what it is, who it is for and what makes it fun.',
  matt:{title:'Message from Matt', text:'Your personal video plays right here. This is a 6-second test clip.', file:'video/test.mp4', poster:'video/test.jpg'},
  workouts:[
    {name:'Workout 1', format:'20-min AMRAP', cap:'20:00',
     moves:[{n:'60',move:'Calorie bike',note:'Split as needed'},{n:'40',move:'Wall balls',note:'20 / 14 lb'},{n:'20',move:'Synchro burpees'}],
     notes:'One partner works while the other rests. Switch any time.',
     scaling:['Lighter wall ball or lower target','Step-back burpees'],
     standards:['Wall ball: hips below knees, ball hits the target','Burpee: chests touch the floor together'],
     videos:[{title:'Wall ball standard'},{title:'Synchro burpee standard'}]},
    {name:'Workout 2', format:'For time', cap:'12:00',
     moves:[{n:'400m',move:'Run',note:'Together'},{n:'50',move:'Kettlebell swings',note:'53 / 35 lb'},{n:'400m',move:'Run',note:'Together'}],
     scaling:['Row 500m in place of each run'], videos:[{title:'Kettlebell swing standard'}]}],
  course:{distance:'Total distance', steps:['Start point','Each turn, in order','Finish line'], videos:[{title:'Ride-through of the course'}]},
  bring:['Water','Bike and helmet, if there is a ride','Your team']
};
