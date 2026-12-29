// The storybook: at least four books for every grade. Pre-K books are read to the child; K and 1st use words children can sound out.
// Each page is [text, picture]. q: two questions, the right answer first; the second one asks for thinking, not just finding.
// retell: a story whose events can be put back in order.
window.DATA.STORIES = [
  // Pre-K: picture books read aloud (each page is read to the child)
  { id:"colors", level:"prek", title:"Colors Everywhere", cover:"🌈", pages:[
    ["I see a red apple.","🍎"],["I see a yellow sun.","☀️"],["I see a green frog.","🐸"],
    ["I see a blue fish.","🐟"],["I see purple grapes.","🍇"],["I see a rainbow!","🌈"]],
    q:[["What was green?",[["frog","🐸"],["apple","🍎"],["sun","☀️"]]],
      ["What was blue?",[["fish","🐟"],["sun","☀️"],["frog","🐸"]]]] },
  { id:"moo", level:"prek", title:"Who Says Moo?", cover:"🐄", pages:[
    ["The cow says moo.","🐄"],["The duck says quack.","🦆"],["The dog says woof.","🐶"],
    ["The cat says meow.","🐱"],["The sheep says baa.","🐑"],["And I say, good night!","🌙"]],
    q:[["Who says quack?",[["duck","🦆"],["cow","🐄"],["dog","🐶"]]],
      ["Who says baa?",[["sheep","🐑"],["cat","🐱"],["duck","🦆"]]]] },
  { id:"count", level:"prek", title:"Count with Me", cover:"🔢", pages:[
    ["One big sun.","☀️"],["Two little birds.","🐦🐦"],["Three red apples.","🍎🍎🍎"],
    ["Four yellow ducks.","🦆🦆🦆🦆"],["Five shiny stars.","⭐⭐⭐⭐⭐"],["Let's count again!","😄"]],
    q:[["How many birds were there?",[["two","🐦🐦"],["one","🐦"],["three","🐦🐦🐦"]]],
      ["What were there five of?",[["stars","⭐"],["birds","🐦"],["apples","🍎"]]]] },
  { id:"teddy", level:"prek", title:"Bedtime for Teddy", cover:"🧸", pages:[
    ["Teddy takes a bath.","🛁"],["Teddy puts on his pajamas.","🧸"],["Teddy brushes his teeth.","🪥"],
    ["Teddy reads a book.","📖"],["Teddy gets a big hug.","🤗"],["Good night, Teddy!","🌙"]],
    q:[["What did Teddy read?",[["book","📖"],["ball","⚽"],["cake","🎂"]]],
      ["What did Teddy get at the end?",[["hug","🤗"],["cake","🎂"],["ball","⚽"]]]] },
  { id:"jet", level:"k", title:"Sam and the Jet", cover:"🚀", pages:[
    ["Sam has a big red jet.","🚀"],["Sam and his cat get in.","🐱"],["The jet can zip up and up.","✨"],
    ["The sun is hot. The cat naps.","☀️"],["Bump! The jet lands in the mud.","💥"],["Sam and the cat had fun.","😄"]],
    q:[["Who got in the jet with Sam?",[["cat","🐱"],["dog","🐶"],["pig","🐷"]]],
      ["What was the jet's color?",[["red","🟥"],["blue","🟦"],["green","🟩"]]]], retell:true },
  { id:"bug", level:"k", title:"The Bug on the Log", cover:"🐛", pages:[
    ["A bug sat on a log.","🐛"],["A big pig ran to the log.","🐷"],["The bug did not like the pig.","😟"],
    ["The bug hid in the log.","🪵"],["The pig sat on the log.","🐷"],["The log was wet. Yuck!","💧"]],
    q:[["Where did the bug hide?",[["log","🪵"],["cup","☕"],["bed","🛏️"]]],
      ["Who did the bug hide from?",[["pig","🐷"],["cat","🐱"],["hen","🐔"]]]], retell:true },
  { id:"pup", level:"k", title:"Pip the Pup", cover:"🐕", pages:[
    ["Pip is a pup.","🐕"],["Pip digs in the mud.","⛏️"],["Pip gets a big red box.","📦"],
    ["In the box is a hat.","🎩"],["Pip has the hat on.","🎩"],["Pip is a pup in a hat!","🐶"]],
    q:[["What was in the box?",[["hat","🎩"],["sock","🧦"],["egg","🥚"]]],
      ["What color was the box?",[["red","🟥"],["blue","🟦"],["green","🟩"]]]], retell:true },
  { id:"fox", level:"k", title:"The Fox and the Hen", cover:"🦊", pages:[
    ["A fox sat in a den.","🦊"],["A red hen got up.","🐔"],["The hen had ten eggs.","🥚"],
    ["The fox ran to the hen.","🦊"],["The hen said, Get back!","🐔"],["The fox ran off. The hen is glad.","😄"]],
    q:[["How many eggs did the hen have?",[["ten","🔟"],["six","6️⃣"],["two","2️⃣"]]],
      ["Who ran off at the end?",[["fox","🦊"],["hen","🐔"],["pig","🐷"]]]], retell:true },
  { id:"cub", level:"k", title:"Bob the Cub", cover:"🐻", pages:[
    ["Bob is a cub.","🐻"],["Bob can run and hop.","🏃"],["Bob sat in the sun.","☀️"],
    ["Bob got a bug in his cup.","🐛"],["Bob had a nap in a hut.","🛖"],["Bob is a fun cub!","🐻"]],
    q:[["What got in Bob's cup?",[["bug","🐛"],["jam","🍓"],["egg","🥚"]]],
      ["Where did Bob nap?",[["hut","🛖"],["bed","🛏️"],["bus","🚌"]]]], retell:true },
  { id:"map", level:"k", title:"Max and the Map", cover:"🗺️", pages:[
    ["Max has a map.","🗺️"],["The map has a red X.","❌"],["Max digs in the sand.","⛏️"],
    ["Max digs and digs.","🏖️"],["Max gets a tin box.","📦"],["In the box is a gem!","💎"]],
    q:[["What was in the box?",[["gem","💎"],["hat","🎩"],["bug","🐛"]]],
      ["What did Max dig in?",[["sand","🏖️"],["log","🪵"],["tub","🛁"]]]], retell:true },
  { id:"pig", level:"k", title:"The Pig in the Mud", cover:"🐷", pages:[
    ["Meg has a pig.","🐷"],["The pig is in the mud.","🟤"],["Meg gets the pig.","👧"],
    ["Meg has mud on her leg.","🦵"],["Meg and the pig get in the tub.","🛁"],["Rub, rub, rub. The pig is pink!","🐷"]],
    q:[["Where did Meg and the pig get clean?",[["tub","🛁"],["bed","🛏️"],["van","🚐"]]],
      ["Who has the pig?",[["Meg","👧"],["Sam","👦"],["cat","🐱"]]]], retell:true },
  { id:"frog", level:"g1", title:"Fred the Frog", cover:"🐸", pages:[
    ["Fred is a frog in a pond.","🐸"],["Fred can jump and swim.","🏊"],["A crab spots Fred.","🦀"],
    ["Snap, snap! said the crab.","🦀"],["Fred jumps on a big plant.","🌱"],["Fred is fast. The crab is not!","🐸"]],
    q:[["Who wanted to get Fred?",[["crab","🦀"],["dog","🐶"],["bee","🐝"]]],
      ["Why did the crab not get Fred?",[["Fred was too fast.","💨"],["Fred was too big.","🐘"],["Fred was asleep.","😴"]]]], retell:true },
  { id:"drum", level:"g1", title:"The Lost Drum", cover:"🥁", pages:[
    ["Glen has a drum.","🥁"],["Bam, bam, bam!","🥁"],["Glen lost his drum.","😟"],
    ["It is not in the tent.","⛺"],["It is not on the desk.","🪑"],["It is in the sand! Glen is glad.","😄"]],
    q:[["Where was the drum?",[["sand","🏖️"],["tent","⛺"],["bed","🛏️"]]],
      ["How did Glen feel at the end?",[["glad","😄"],["mad","😠"],["sad","😢"]]]], retell:true },
  { id:"moon", level:"g1", title:"Jack and the Moon Ship", cover:"🌙", pages:[
    ["Jack has a ship.","🚀"],["The ship can zoom to the moon.","🌙"],["On the moon, Jack sees a rock.","🪨"],
    ["The rock is not a rock. It is a green bug!","🐛"],["The bug has ten feet.","🦶"],["Jack and the bug had lunch. Then Jack zoomed back.","🚀"]],
    q:[["What did Jack see on the moon?",[["bug","🐛"],["duck","🦆"],["sheep","🐑"]]],
      ["What did Jack think the bug was at first?",[["rock","🪨"],["ship","🚢"],["hat","🎩"]]]], retell:true },
  { id:"sheep", level:"g1", title:"Six Sheep", cover:"🐑", pages:[
    ["Six sheep sleep in a shed.","🐑"],["A chick sings, cheep, cheep!","🐥"],["The sheep get up.","🐑"],
    ["The sheep munch on green grass.","🌱"],["Then the sheep need a bath.","🛁"],["Splash! Six wet sheep!","💦"]],
    q:[["Who sang cheep, cheep?",[["chick","🐥"],["sheep","🐑"],["fish","🐟"]]],
      ["Why were the sheep wet at the end?",[["They had a bath.","🛁"],["It rained on them.","🌧️"],["They fell in a pond.","🐸"]]]], retell:true },
  { id:"chick", level:"g1", title:"The Chick and the Duck", cover:"🐥", pages:[
    ["A chick and a duck sat by the pond.","🐥"],["The duck swam, but the chick did not.","🦆"],["Quack! said the duck. Jump in!","🦆"],
    ["The chick got wet and sad.","😢"],["The duck let the chick sit on his back.","🦆"],["Then they swam past the fish.","🐟"]],
    q:[["Who did the chick sit on?",[["duck","🦆"],["frog","🐸"],["fish","🐟"]]],
      ["Why did the duck let the chick sit on his back?",[["to be kind","💛"],["to win a race","🏁"],["to get some lunch","🥪"]]]], retell:true },
  { id:"shell", level:"g1", title:"Seth and the Shell", cover:"🐚", pages:[
    ["Seth went to the beach.","🏖️"],["He sees a big pink shell.","🐚"],["Seth picks up the shell.","✋"],
    ["A small crab is in it!","🦀"],["The crab runs back to the sand.","🦀"],["Seth sings a song and swims.","🏊"]],
    q:[["What was in the shell?",[["crab","🦀"],["fish","🐟"],["duck","🦆"]]],
      ["Why did the crab run back to the sand?",[["Seth picked up its shell.","✋"],["It was time for lunch.","🥪"],["It saw a duck.","🦆"]]]], retell:true },
  { id:"thump", level:"g1", title:"Thump in the Night", cover:"🌙", pages:[
    ["Jill hears a thump in the night.","🌙"],["Thump! Is it a thing in the hall?","😮"],["Jill gets up and switches on the lamp.","💡"],
    ["It is just the cat with a ball of string.","🐱"],["The cat jumps on the bed.","🛏️"],["Then Jill and the cat sleep.","😴"]],
    q:[["What made the thump?",[["cat","🐱"],["dog","🐶"],["frog","🐸"]]],
      ["How did Jill feel when she heard the thump?",[["a little scared","😨"],["very hungry","😋"],["very mad","😠"]]]], retell:true },
  { id:"kite", level:"g2", title:"Jane and the Kite", cover:"🪁", pages:[
    ["Jane has a red kite.","🪁"],["She runs to the lake with it.","🏞️"],["The wind takes the kite up high.","🌬️"],
    ["It sails by a goat on a hill.","🐐"],["Then the rain came, so Jane ran home.","🌧️"],["Jane and her kite are wet, but safe.","🏠"]],
    q:[["Where did Jane take her kite?",[["lake","🏞️"],["farm","🚜"],["store","🏪"]]],
      ["Why did Jane run home?",[["It started to rain.","🌧️"],["She was hungry.","😋"],["She lost her kite.","😟"]]]], retell:true },
  { id:"farm", level:"g2", title:"A Storm on the Farm", cover:"🚜", pages:[
    ["Bert has a farm with a big red barn.","🚜"],["A dark storm is on the way.","⛈️"],["Bert gets the horse and the goat.","🐴"],
    ["He takes them into the barn.","🛖"],["The storm is loud, but the barn keeps them dry.","☔"],["In the morning, the sun is out.","🌞"]],
    q:[["Where did Bert take the horse and the goat?",[["barn","🛖"],["boat","⛵"],["car","🚗"]]],
      ["Why did Bert put the animals in the barn?",[["to keep them safe and dry","☔"],["to feed them lunch","🥕"],["to teach them a trick","🎩"]]]], retell:true },
  { id:"snow", level:"g2", title:"The Snow Day", cover:"❄️", pages:[
    ["Rose woke up and saw snow on the ground.","❄️"],["She put on her coat, boots, and a scarf.","🧣"],["Rose and her brother made a snowman.","⛄"],
    ["They gave him a carrot nose and a red hat.","🥕"],["Then they had hot cocoa by the fire.","☕"],["It was the best snow day ever.","😄"]],
    q:[["What was the snowman's nose?",[["carrot","🥕"],["apple","🍎"],["stick","🪵"]]],
      ["What kind of day did Rose have?",[["a fun day","😄"],["a scary day","😨"],["a boring day","😴"]]]], retell:true },
  { id:"tooth", level:"g2", title:"The Loose Tooth", cover:"🦷", pages:[
    ["Mark had a loose tooth.","🦷"],["He could wiggle it with his tongue.","😛"],["At lunch, he bit into a crunchy apple.","🍎"],
    ["Crunch! The tooth came out!","🦷"],["That night, Mark put it under his pillow.","🛏️"],["In the morning, he found a shiny coin.","🪙"]],
    q:[["What did Mark bite when his tooth came out?",[["apple","🍎"],["bread","🍞"],["corn","🌽"]]],
      ["What does loose mean in this story?",[["ready to come out","🦷"],["very clean","✨"],["much too big","🐘"]]]], retell:true },
  { id:"race", level:"g2", title:"Turtle and Hare", cover:"🐢", pages:[
    ["Turtle and Hare had a race to the big oak tree.","🌳"],["Hare ran fast and was far ahead.","🐇"],["He stopped to take a nap under a bush.","😴"],
    ["Turtle kept going, slow and steady.","🐢"],["When Hare woke up, Turtle was at the tree.","🌳"],["Turtle won the race!","🏆"]],
    q:[["Who won the race?",[["Turtle","🐢"],["Hare","🐇"],["Fox","🦊"]]],
      ["Why did Hare lose?",[["He stopped to nap.","😴"],["He ran the wrong way.","↩️"],["He hurt his foot.","🩹"]]]], retell:true },
  { id:"garden", level:"g3", title:"The Secret Seed Box", cover:"🌻", pages:[
    ["Maya found an old wooden box behind the shed.","📦"],["Inside were packets of seeds and a folded note.","🌱"],["The note said, Plant me and wait.","📝"],
    ["Maya planted the seeds and watered them every morning.","💧"],["After three weeks, tiny green sprouts popped up.","🌿"],["By summer, her yard was full of bright sunflowers.","🌻"]],
    q:[["What grew from the seeds?",[["sunflowers","🌻"],["apples","🍎"],["carrots","🥕"]]],
      ["What does sprouts mean in this story?",[["baby plants","🌱"],["small birds","🐦"],["drops of water","💧"]]]], retell:true },
  { id:"robot", level:"g3", title:"Robot Rex Helps Out", cover:"🤖", pages:[
    ["Rex was a small robot who lived in a busy kitchen.","🤖"],["Every morning, he helped Dad make pancakes.","🥞"],["One day, Rex dropped a bowl of batter on the floor.","🥣"],
    ["Rex felt terrible, but Dad just laughed.","😄"],["Together they cleaned up the mess and started again.","🧽"],["The second batch of pancakes was the best ever.","⭐"]],
    q:[["What did Dad do when Rex dropped the bowl?",[["He laughed.","😄"],["He yelled.","😠"],["He cried.","😢"]]],
      ["What lesson does Rex learn?",[["Mistakes can be fixed.","🧽"],["Robots can't cook.","🤖"],["Never help in the kitchen.","🚫"]]]], retell:true },
  { id:"fair", level:"g3", title:"The Science Fair", cover:"🔬", pages:[
    ["Lena wanted to know which paper towel was the strongest.","🔬"],["She tested three kinds by piling pennies on wet towels.","🪙"],["The first towel ripped after twelve pennies.","📄"],
    ["The second towel held twenty pennies before it tore.","📄"],["The third towel held forty pennies and still did not rip.","💪"],["Lena won a blue ribbon for her careful testing.","🎗️"]],
    q:[["How many pennies did the third towel hold?",[["forty pennies","🪙"],["twelve pennies","🪙"],["twenty pennies","🪙"]]],
      ["Why did Lena win?",[["She tested carefully.","🔬"],["She bought the best towels.","🛒"],["She worked the fastest.","💨"]]]] },
  { id:"owls", level:"g3", title:"Night Hunters", cover:"🦉", pages:[
    ["Owls are birds that hunt at night.","🦉"],["Their large eyes help them see in the dark.","👀"],["An owl can turn its head almost all the way around.","🔄"],
    ["Soft feathers let owls fly without making a sound.","🪶"],["They catch mice, insects, and even fish.","🐭"],["During the day, most owls rest in trees.","🌳"]],
    q:[["When do owls hunt?",[["at night","🌙"],["in the morning","🌅"],["at lunchtime","🥪"]]],
      ["Why do soft feathers help an owl hunt?",[["Its prey can't hear it coming.","🤫"],["They keep it warm.","🧣"],["They help it see.","👀"]]]] },
  { id:"jar", level:"g3", title:"The Kindness Jar", cover:"🫙", pages:[
    ["Mr. Patel put an empty jar on his desk.","🫙"],["Each time a student did something kind, he added a marble.","🔵"],["Jamal helped a new student find the library.","📚"],
    ["Ava shared her markers with the whole table.","🖍️"],["By Friday, the jar was full.","🫙"],["The class celebrated with a picnic outside.","🧺"]],
    q:[["Why did Mr. Patel add a marble?",[["Someone was kind.","💛"],["Someone was loud.","📢"],["Someone was late.","⏰"]]],
      ["What will most likely happen next?",[["The class will keep being kind.","💛"],["The teacher will break the jar.","💥"],["The students will stop helping.","🙅"]]]], retell:true },
  { id:"volcano", level:"g4", title:"Inside a Volcano", cover:"🌋", pages:[
    ["A volcano is an opening in the Earth's crust.","🌋"],["Deep underground, rock gets so hot that it melts into magma.","🔥"],["When pressure builds up, the magma pushes toward the surface.","⬆️"],
    ["Once it flows out of the volcano, magma is called lava.","🌋"],["The lava slowly cools and hardens into new rock.","🪨"],["Over many years, eruptions can build whole islands.","🏝️"]],
    q:[["What is magma called after it flows out of a volcano?",[["lava","🌋"],["steam","💨"],["sand","🏖️"]]],
      ["What does hardens mean here?",[["becomes solid","🪨"],["becomes difficult","😣"],["becomes hot","🔥"]]]] },
  { id:"lighthouse", level:"g4", title:"The Lighthouse Keeper", cover:"🌊", pages:[
    ["Grandpa Leo kept the lighthouse on the rocky coast.","🌊"],["Each night, he climbed one hundred steps to light the lamp.","🪜"],["One stormy evening, the lamp flickered and went dark.","🌩️"],
    ["Leo heard a ship's horn somewhere in the fog.","🚢"],["He quickly replaced the bulb, and the beam swept across the water.","💡"],["The ship turned safely away from the rocks.","⚓"]],
    q:[["Why was the ship in danger?",[["The light went out.","🌩️"],["It ran out of fuel.","⛽"],["A whale bumped it.","🐋"]]],
      ["Which word best describes Leo?",[["dependable","⭐"],["lazy","😴"],["fearful","😨"]]]], retell:true },
  { id:"water", level:"g4", title:"The Water Cycle", cover:"💧", pages:[
    ["Water on Earth is always on the move.","💧"],["The sun heats lakes and oceans, turning some water into vapor.","☀️"],["This process is called evaporation.","♨️"],
    ["As the vapor rises, it cools and forms clouds. This is condensation.","☁️"],["When the drops get heavy, they fall as rain or snow.","🌧️"],["The water flows back to the ocean, and the cycle begins again.","🌊"]],
    q:[["What is it called when water turns into vapor?",[["evaporation","♨️"],["condensation","☁️"],["precipitation","🌧️"]]],
      ["What happens right after vapor cools?",[["Clouds form.","☁️"],["The ocean heats up.","🌊"],["Rivers dry out.","🏜️"]]]] },
  { id:"mapmaker", level:"g4", title:"The Mapmaker's Helper", cover:"🧭", pages:[
    ["In a busy port town, Tomas worked for an old mapmaker.","🧭"],["Each day he copied coastlines in careful ink.","🖋️"],["One morning, a sailor rushed in with a torn map.","📜"],
    ["The sailor needed a safe harbor before the storm arrived.","⛈️"],["Tomas remembered a hidden cove from a map he had copied.","🗺️"],["Thanks to his memory, the ship reached shelter just in time.","⚓"]],
    q:[["How did Tomas help the sailor?",[["He remembered a hidden cove.","🧭"],["He fixed the ship.","🔧"],["He sailed the ship himself.","⛵"]]],
      ["How did Tomas's daily work help him?",[["He had learned the maps well.","🗺️"],["It made him a strong swimmer.","🏊"],["It taught him to sail.","⛵"]]]], retell:true },
  { id:"monarch", level:"g4", title:"The Monarch Journey", cover:"🦋", pages:[
    ["Every fall, millions of monarch butterflies fly south.","🦋"],["Some travel nearly three thousand miles to reach Mexico.","🗺️"],["They rest in the same mountain forests year after year.","🌲"],
    ["No single butterfly makes the whole round trip.","🔄"],["Their great-grandchildren fly back north in the spring.","🌸"],["Scientists are still learning how monarchs find their way.","🔬"]],
    q:[["Where do many monarchs fly in the fall?",[["Mexico","🇲🇽"],["Canada","🇨🇦"],["Alaska","🏔️"]]],
      ["What is surprising about the trip back north?",[["Different butterflies make it.","🦋"],["It takes only one day.","📅"],["They walk part of the way.","🚶"]]]] },
  { id:"bees", level:"g5", title:"Why Bees Matter", cover:"🐝", pages:[
    ["Honeybees do much more than make honey.","🐝"],["As they collect nectar, pollen sticks to their fuzzy bodies.","🌼"],["When they visit the next flower, some of that pollen rubs off.","🌸"],
    ["This process, called pollination, helps plants make fruit and seeds.","🍎"],["Bees help pollinate about one third of the food people eat.","🥕"],["Protecting bees means protecting our food supply.","🌍"]],
    q:[["What is the main idea?",[["Bees are important for growing food.","🐝"],["Bees make a lot of honey.","🍯"],["Bees can sting people.","⚠️"]]],
      ["What would most likely happen if there were far fewer bees?",[["There would be less fruit.","🍎"],["There would be more honey.","🍯"],["Flowers would grow faster.","🌸"]]]] },
  { id:"mars", level:"g5", title:"Mission to Mars", cover:"🔴", pages:[
    ["Captain Ortiz checked the screens one last time before landing.","👩‍🚀"],["Mars glowed a rusty red outside the small window.","🔴"],["The crew felt a jolt as the lander touched the dusty ground.","🛬"],
    ["Through her visor, Ortiz saw towering cliffs and a pale pink sky.","🏜️"],["She planted a flag and recorded a message for everyone back on Earth.","🚩"],["We made it, she said. This is only the beginning.","🚀"]],
    q:[["How does Captain Ortiz most likely feel at the end?",[["Proud and hopeful","😊"],["Bored and sleepy","😴"],["Angry and upset","😠"]]],
      ["What does towering mean in this story?",[["very tall","⛰️"],["very old","🕰️"],["very dusty","🌫️"]]]] },
  { id:"press", level:"g5", title:"The Printing Press", cover:"📜", pages:[
    ["Long ago, books in Europe were copied by hand.","✍️"],["A single book could take a scribe many months to finish.","📖"],["Then Johannes Gutenberg built a printing press with movable metal letters.","🖨️"],
    ["Workers could now print hundreds of pages in a single day.","📄"],["Books became cheaper, and more people learned to read.","📚"],["Ideas spread faster than ever before, and that changed history.","💡"]],
    q:[["What was the biggest effect of the printing press?",[["Ideas spread faster.","💡"],["Books got heavier.","📚"],["Scribes worked longer.","✍️"]]],
      ["Why did books become cheaper?",[["They could be made much faster.","⚡"],["People stopped reading.","🙅"],["Scribes worked for free.","✍️"]]]] },
  { id:"ridge", level:"g5", title:"Rescue on the Ridge", cover:"⛰️", pages:[
    ["Priya tightened her pack as the trail grew steep.","🎒"],["Dark clouds gathered over the ridge, and the wind picked up.","🌩️"],["Halfway up, she spotted a hiker sitting on a rock, holding his ankle.","🦶"],
    ["Priya shared her water and called the ranger station.","📱"],["Within an hour, two rangers arrived with a stretcher.","🚑"],["As they carried the hiker down, he thanked Priya again and again.","🙏"]],
    q:[["Why was the hiker sitting on the rock?",[["He hurt his ankle.","🦶"],["He was eating lunch.","🥪"],["He was waiting for a bus.","🚌"]]],
      ["Which detail shows that Priya was prepared?",[["She carried water and a phone.","🎒"],["She saw dark clouds.","🌩️"],["The trail was steep.","⛰️"]]]], retell:true },
  { id:"reef", level:"g5", title:"Cities Under the Sea", cover:"🐠", pages:[
    ["Coral reefs cover less than one percent of the ocean floor.","🌊"],["Yet about a quarter of all ocean species live on them.","🐠"],["Corals are tiny animals that build hard skeletons of limestone.","🪸"],
    ["Colorful algae live inside the corals and make food from sunlight.","☀️"],["When the water gets too warm, corals lose their algae and turn white.","🤍"],["Protecting reefs helps all the creatures that depend on them.","🐢"]],
    q:[["What happens when the water gets too warm?",[["The corals turn white.","🤍"],["The corals grow faster.","📈"],["The fish get bigger.","🐟"]]],
      ["Why did the author write this?",[["to explain why reefs matter","🪸"],["to sell diving trips","🤿"],["to tell a scary story","👻"]]]] }
];
