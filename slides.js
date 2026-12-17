// ============================================================
//  PANATIERI'S TV SLIDES  —  the only file to edit for everyday
//  changes. Each TV re-reads it every hour.
//
//  tv: 1 = pizza, apps & subs     tv: 2 = pasta, chicken, seafood
//  style: 'pop'    = tablecloth + tilted snapshot
//         'full'   = full-screen photo
//         'poster' = bold green/red poster, dish spins in a circle
//  hidden: true -> keeps a slide here but off the TV
//  draft:  true -> family slide waits for names/words (preview: ?tv=1&drafts)
//  price: '$23' -> shows a price tag (off for now: Slice's online
//                  prices may not match the counter)
// ============================================================
(typeof window !== 'undefined' ? window : globalThis).TV_CONTENT = {
  settings: {
    version: 14,
    theme: 'tile',        // retro look: 'tile' = Corner Joint (also 'club', 'neon')           // bump this whenever you replace a photo, so the TVs fetch the new one
    slideSeconds: 6,      // dish, family and card slides
    listSeconds: 10,      // menu list slides (more to read)
    duoSeconds: 7,        // two-dish split slides
    collageSeconds: 8,    // four-photo collage slides
    reelSeconds: 9,       // scrolling photo-reel slides
    // Both TVs join for one shared moment every 2 minutes (they must both show the same clock time).
    // leftTv = the TV number that hangs on the LEFT when you face the counter.
    sync: { every: 120, seconds: 10, leftTv: 1, moments: ['roll', 'wall', 'flag'] },
    duo: 'split',         // pair snapshot dishes two per screen: 'split' (half & half), 'snaps' (two snapshots), or '' for off
    lunchStart: '11:00',
    lunchEnd: '15:00',
    dishesBetweenSpecials: 2,
  },

  // ---------------- FEATURED DISHES (best photos only) ----------------
  dishes: [
    // TV 1 — pizza, apps & subs
    { id: 'fried-calamari', tv: 1, style: 'full', kicker: 'Share it… or don\'t', name: 'Fried Calamari', tagline: 'Golden & crispy — classic, Buffalo or balsamico.', photo: 'assets/food/fried-calamari.jpg', sticker: 'CRUNCH!' },
    { id: 'chicken-bacon-ranch-pizza', tv: 1, style: 'pop', kicker: 'Ever tried our…', name: 'Chicken Bacon Ranch Pizza', tagline: 'Fried chicken tenders, ranch & crispy bacon — on a pie.', photo: 'assets/food/chicken-bacon-ranch-pizza.jpg', sticker: 'TRY IT!' },
    { id: 'works-pizza', tv: 1, style: 'poster', kicker: 'Can\'t decide?', name: 'Panatieri\'s Works', tagline: 'Pepperoni, sausage, mushroom, peppers & onion.', photo: 'assets/food/works-pizza.jpg', sticker: 'LOADED!' },
    { id: 'garlic-bread', tv: 1, style: 'full', kicker: 'Add it on', name: 'Garlic Bread', tagline: 'Toasty, garlicky, gone in a minute. Add cheese!', photo: 'assets/food/garlic-bread.jpg', sticker: 'CHEESY!' },
    { id: 'penne-vodka-pizza', tv: 1, style: 'pop', kicker: 'Pasta on a pizza?', name: 'Penne Vodka Pizza', tagline: 'Yes, really. Creamy vodka sauce & penne, baked on our crust.', photo: 'assets/food/penne-vodka-pizza.jpg', sticker: 'YES, REALLY!' },
    { id: 'hawaiian-pizza', tv: 1, style: 'poster', kicker: 'Team pineapple?', name: 'Hawaiian Pizza', tagline: 'Ham & pineapple. Don\'t knock it till you try it.', photo: 'assets/food/hawaiian-pizza.jpg', sticker: 'BRAVE?' },
    { id: 'wings', tv: 1, style: 'full', kicker: 'Game day ready', name: 'Wings', tagline: 'Hot, mild, BBQ or sweet chili.', photo: 'assets/food/wings.jpg', sticker: 'SAUCY!' },
    { id: 'broccoli-pizza', tv: 1, style: 'pop', kicker: 'Ever tried our…', name: 'Broccoli Pizza', tagline: 'Mozzarella, ricotta & broccoli. A white-pie classic.', photo: 'assets/food/broccoli-pizza.jpg', sticker: 'TRY IT!' },
    { id: 'bbq-chicken-pizza', tv: 1, style: 'poster', kicker: 'Sweet & smoky', name: 'BBQ Chicken Pizza', tagline: 'Chicken, BBQ sauce & mozzarella.', photo: 'assets/food/bbq-chicken-pizza.jpg', sticker: 'TRY IT!' },
    { id: 'mozzarella-sticks', tv: 1, style: 'pop', kicker: 'Kids love \'em', name: 'Mozzarella Sticks', tagline: 'Six golden sticks with marinara for dipping.', photo: 'assets/food/mozzarella-sticks.jpg', sticker: 'DIP IT!' },
    { id: 'italian-sub', tv: 1, style: 'pop', kicker: 'Stacked high', name: 'Italian Sub', tagline: 'Piled with Italian meats, provolone & all the fixings.', photo: 'assets/food/italian-sub.jpg', sticker: 'BIG!' },
    { id: 'pepperoni-pie', tv: 1, style: 'poster', kicker: 'The classic', name: 'Pepperoni Pie', tagline: 'Edge-to-edge pepperoni on our cheese pie. Never goes out of style.', photo: 'assets/food/pepperoni-pie.jpg', sticker: 'CLASSIC!' },
    { id: 'half-half', tv: 1, style: 'poster', kicker: 'Can\'t decide?', name: 'Go Half & Half', tagline: 'Two pies in one. Ask for any two toppings, half and half.', photo: 'assets/food/mushroom-pie.jpg', sticker: 'WHY NOT?' },
    { id: 'chicken-parm-sub', tv: 1, style: 'pop', kicker: 'Lunch hero', name: 'Chicken Parm Sub', tagline: 'Crispy cutlet, marinara & melted mozzarella. Comes with tater tots.', photo: 'assets/food/chicken-parm-sub.jpg', sticker: 'TOTS TOO!' },

    // TV 2 — pasta, chicken, seafood, soup & salad
    { id: 'frutta-di-mare', tv: 2, style: 'full', kicker: 'From the sea', name: 'Frutta di Mare', tagline: 'Shrimp, clams, mussels & calamari over linguini.', photo: 'assets/food/frutta-di-mare.jpg', sticker: 'TRY IT!' },
    { id: 'chicken-margherita', tv: 2, style: 'pop', kicker: 'A house favorite', name: 'Chicken Margherita', tagline: 'Tender chicken, fresh tomato & melted mozzarella.', photo: 'assets/food/chicken-margherita.jpg', sticker: 'TRY IT!' },
    { id: 'antipasto', tv: 2, style: 'poster', kicker: 'Bring friends', name: 'Antipasto di Casa', tagline: 'Meats, cheeses, fresh mozzarella & veggies to share.', photo: 'assets/food/antipasto.jpg', sticker: 'SHARE IT!' },
    { id: 'penne-vodka', tv: 2, style: 'full', kicker: 'Creamy, dreamy', name: 'Penne Vodka', tagline: 'Our pink vodka sauce over penne.', photo: 'assets/food/penne-vodka-plated.jpg', sticker: 'MMM!' },
    { id: 'lasagna', tv: 2, style: 'pop', kicker: 'Like Sunday dinner', name: 'Homemade Lasagna', tagline: 'Layers of pasta, ricotta, meat sauce & mozzarella.', photo: 'assets/food/lasagna.jpg', sticker: 'HOMEMADE!' },
    { id: 'stracciatella', tv: 2, style: 'poster', kicker: 'Soup season!', name: 'Stracciatella', tagline: 'Italian spinach egg-drop soup with sausage.', photo: 'assets/food/stracciatella.jpg', sticker: 'COZY!' },
    { id: 'broccoli-sausage', tv: 2, style: 'full', kicker: 'Ever tried our…', name: 'Broccoli & Sausage', tagline: 'Penne, sweet sausage & broccoli in garlic & oil.', photo: 'assets/food/broccoli-sausage.jpg', sticker: 'TRY IT!' },
    { id: 'baked-ziti', tv: 2, style: 'pop', kicker: 'Straight from the oven', name: 'Baked Ziti', tagline: 'Ziti, ricotta & marinara under melted mozzarella.', photo: 'assets/food/baked-ziti.jpg', sticker: 'HOT!' },
    { id: 'tortellini-brodo', tv: 2, style: 'poster', kicker: 'Like Nonna\'s', name: 'Tortellini in Brodo', tagline: 'Little cheese tortellini in warm broth.', photo: 'assets/food/tortellini-brodo.jpg', sticker: 'COZY!' },
    { id: 'mammas-tomato-sauce', tv: 2, style: 'full', kicker: 'Mamma\'s recipe', name: 'Mamma\'s Tomato Sauce', tagline: 'Simple, bright & made the family way.', photo: 'assets/food/mammas-tomato-sauce.jpg', sticker: 'FAMILY!' },
    { id: 'alfredo', tv: 2, style: 'pop', kicker: 'Twirl it', name: 'Fettuccine Alfredo', tagline: 'Rich, creamy & cheesy.', photo: 'assets/food/alfredo.jpg', sticker: 'CREAMY!' },
    { id: 'chicken-marsala', tv: 2, style: 'full', kicker: 'A dinner classic', name: 'Chicken Marsala', tagline: 'Tender chicken & mushrooms in a rich Marsala wine sauce.', photo: 'assets/food/chicken-marsala.jpg', sticker: 'TRY IT!' },
    { id: 'meatballs', tv: 2, style: 'poster', kicker: 'Nonna approved', name: 'Our Meatballs', tagline: 'Big, tender & smothered in marinara. Add them to any pasta.', photo: 'assets/food/meatballs.jpg', sticker: 'MANGIA!' },

    // Photos not good enough to feature (kept for family picks / later)
    { id: 'chicken-parm', tv: 2, hidden: true, name: 'Chicken Parmigiana', photo: 'assets/food/chicken-parm.jpg' },
    { id: 'philly-cheesesteak-pizza', tv: 1, hidden: true, name: 'Philly Cheesesteak Pizza', photo: 'assets/food/philly-cheesesteak-pizza.jpg' },
    { id: 'cheesesteak', tv: 1, hidden: true, name: 'Cheesesteak', photo: 'assets/food/cheesesteak.jpg' },
    { id: 'chicken-milanese', tv: 2, hidden: true, name: 'Chicken Milanese' }, // no photo yet
  ],

  // ---------------- MENU LISTS (one section per slide) ----------------
  menus: [
    // TV 1
    { id: 'pizzas', tv: 1, script: 'Fresh from the oven', title: 'Our Pizzas', photo: 'assets/food/works-pizza.jpg',
      items: ['Cheese', 'Panatieri\'s Works', 'Meat Lovers', 'Margherita', 'Tomato & Pesto', 'Hawaiian', 'Broccoli', 'Bianca', 'Five Cheese', 'Eggplant Parmigiana', 'Penne Vodka', 'Spinach & Tomato', 'Baked Ziti'] },
    { id: 'chicken-pizzas', tv: 1, script: 'Chicken lovers', title: 'Chicken Pizzas', photo: 'assets/food/bbq-chicken-pizza.jpg',
      items: ['Chicken Parmigiana', 'Chicken Marsala', 'Buffalo Chicken', 'BBQ Chicken', 'Chicken Bacon Ranch', 'Philly Cheesesteak', 'Chicken Caesar'] },
    { id: 'apps', tv: 1, script: 'Start with something good', title: 'Appetizers & Sides',
      items: ['Fried Calamari', 'Wings', 'Chicken Tenders', 'Mozzarella Sticks', 'Provolone Wheel', 'Rice Balls (Arancini)', 'Frisella', 'Eggplant Rollatini', 'Eggplant Florentino', 'Stuffed Portobello', 'Fresh Mussels', 'Fresh Clams', 'Garlic Bread', 'Cheese Garlic Bread', 'Pizza Fries', 'French Fries', 'Sautéed Broccoli or Spinach', 'Meatballs or Sausage'] },
    { id: 'rolls', tv: 1, script: 'Rolled, stuffed & baked', title: 'Calzones, Stromboli & Rolls', photo: 'assets/food/stromboli-ring.jpg',
      groups: [
        { title: 'Rolls', items: ['Pepperoni', 'Ham & Cheese', 'Sausage', 'Spinach', 'Broccoli', 'Grilled Chicken'] },
        { title: 'Stromboli', items: ['Pepperoni & Sausage', 'Sausage, Peppers & Onions', 'Chicken & Roasted Peppers', 'Eggplant & Spinach'] },
        { title: 'Calzone', items: ['Ricotta & Mozzarella'] },
      ] },
    { id: 'hot-subs', tv: 1, script: 'Hot off the grill', title: 'Hot Subs', note: 'Parm subs come with tater tots', photo: 'assets/food/chicken-parm-sub.jpg',
      items: ['Cheesesteak', 'Cheesesteak Special', 'Cheesesteak Hoagie', 'Chicken Cheesesteak', 'Chicken Parmigiana', 'Meatball Parmigiana', 'Eggplant Parmigiana', 'Sausage Parmigiana', 'Sausage, Pepper & Onion', 'Grilled Chicken Hoagie', 'Grilled Chicken Caesar', 'Buffalo Chicken Caesar'] },
    { id: 'cold-subs', tv: 1, script: 'Stacked high', title: 'Cold Subs & Sandwiches', photo: 'assets/food/italian-sub.jpg',
      items: ['Italian Sub', 'Caprese Sub', 'Ham & Cheese Sub', 'Turkey & Cheese Sub', 'Prosciutto & Fresh Mozzarella', 'Grilled Chicken Specialty', 'Bruschetta Cheesesteak', 'Grilled Veggie', 'Pizza Steak', 'Chicken Bacon Ranch', 'Chicken Italiano', 'BBQ Chicken Cheddar', 'Campo Focaccia'] },

    // TV 2
    { id: 'pasta', tv: 2, script: 'Pick your pasta', title: 'Pasta Dinners', note: 'Served with garden salad & bread', photo: 'assets/food/penne-vodka.jpg',
      items: ['Vodka', 'Alfredo', 'Mamma\'s Tomato Sauce', 'Marinara', 'Meat Sauce', 'Bolognese', 'Meatballs', 'Sausage', 'Broccoli & Sausage', 'Carbonara', 'Puttanesca', 'Arrabbiata', 'Portobello', 'Florentino', 'Con Pollo', 'Nonna\'s Special'] },
    { id: 'baked', tv: 2, script: 'Bubbling hot', title: 'Baked Pasta & Eggplant', note: 'Served with garden salad & bread', photo: 'assets/food/lasagna.jpg',
      items: ['Homemade Lasagna', 'Baked Ziti', 'Baked Ziti Sicilian', 'Stuffed Shells', 'Tortellini al Forno', 'Eggplant Parmigiana', 'Eggplant Florentino', 'Eggplant Rollatini'] },
    { id: 'chicken', tv: 2, script: 'Chicken, fifteen ways', title: 'Chicken Dinners', note: 'With pasta, salad & bread', photo: 'assets/food/chicken-marsala.jpg',
      items: ['Parmigiana', 'Francese', 'Marsala', 'Margherita', 'Milanese', 'Saltimbocca', 'Sorrentino', 'Savoy', 'Oreganato', 'Balsamico', 'Portobello', 'Fantasia', 'Giambotta', 'Murphy', 'D\'oro (with shrimp)'] },
    { id: 'seafood', tv: 2, script: 'From the sea', title: 'Seafood', note: 'Over linguini, with salad & bread', photo: 'assets/food/frutta-di-mare.jpg',
      items: ['Frutta di Mare', 'Shrimp Scampi', 'Shrimp Fra Diavolo', 'Shrimp Marinara', 'Shrimp & Broccoli', 'Calamari', 'Mussels', 'White Clam Sauce', 'Red Clam Sauce'] },
    { id: 'soup-salad', tv: 2, script: 'Something lighter', title: 'Soups & Salads', photo: 'assets/food/stracciatella.jpg',
      items: ['Tortellini in Brodo', 'Stracciatella', 'Pasta Fagioli', 'Antipasto di Casa', 'Panatieri\'s Salad', 'The Boss Salad', 'Chef\'s Salad', 'Italian Salad', 'Caesar Salad', 'Garden Salad'] },
    { id: 'kids', tv: 2, script: 'Under 12?', title: 'Kids\' Menu', photo: 'assets/food/baked-ziti.jpg',
      items: ['Baked Ziti', 'Penne Vodka', 'Mac & Cheese', 'Tenders & Fries', 'Spaghetti Marinara', 'Penne Marinara', 'Spaghetti with Butter', 'Penne with Meatball'] },
  ],

  // ---------------- MEET THE FAMILY ----------------
  // story = a short line about them (no quote marks). quote = their own words.
  // pickDishId = their favorite dish (leave out if we don't know it yet).
  // draft: true keeps a slide off the TV until it's ready.
  family: [
    { id: 'owner', name: 'Joe', role: 'Owner · Born in Italy', story: 'Joe came over from Italy with Isabella, chasing the American dream. Panatieri\'s is where it led.', photo: 'assets/family/owner.jpg' },
    { id: 'mother', name: 'Isabella', role: 'Owner · Born in Italy', story: 'She and Joe crossed the ocean to build something of their own — and built it together.', photo: 'assets/family/mother.jpg' },
    { id: 'son', name: 'Giovanni', role: 'The next generation', story: 'Joe & Isabella\'s son, stepping up to carry the family restaurant forward.', photo: 'assets/family/son.jpg' },
    { id: 'daughter', name: 'Josephine', role: 'Catering', story: 'Handles our catering at the satellite kitchen. Planning a party? She\'s your person.', photo: 'assets/family/daughter.jpg', cap: 'Josephine & Mamma', favorites: ['Chicken Milanese', 'Portobello Mushroom', 'Arancini', 'Classic Chicken Club'] },
    { id: 'chef', name: 'Elvis', role: 'Head chef · 15+ years', story: 'With us for over 15 years. An incredible chef, and part of the family.', photo: 'assets/family/chef.jpg' },
  ],

  // ---------------- FUN CARDS ----------------
  cards: [
    { id: 'logo', kind: 'logo', title: 'Family-owned in Flemington', body: 'Pizza & pasta, made by our family for yours.' },
    { id: 'story', kind: 'fun', script: 'Our story', title: 'From Italy to Flemington', body: 'Joe & Isabella were born in Italy and came here with a dream. Today it\'s a family business — Giovanni and Josephine included.', photo: 'assets/family/famiglia-1.jpg', sticker: 'FAMIGLIA!', cap: 'Joe & Isabella, back then' },
    { id: 'team', kind: 'fun', script: 'Say hi to', title: 'The Kitchen Crew', body: 'Making your food fresh, every single day.', photo: 'assets/family/team.jpg', sticker: 'CIAO!' },
    { id: 'pies', tv: 1, kind: 'collage', script: 'Pick a pie, any pie', title: 'Fresh From the Oven', body: 'Round or square, plain or loaded — there\'s a pie here for everyone.', photos: ['assets/food/pepperoni-pie.jpg', 'assets/food/square-pie.jpg', 'assets/food/mushroom-pie.jpg', 'assets/food/tomato-pie.jpg'] },
    { id: 'bread', kind: 'collage', script: 'Made right here', title: 'Every Loaf Is Homemade', body: 'Sub rolls, focaccia, panini — every bread we serve is made fresh in-house, every single day.', photos: ['assets/food/italian-sub.jpg', 'assets/food/grilled-chicken-focaccia.jpg', 'assets/food/panini-spread.jpg', 'assets/food/chicken-parm-sub.jpg'] },
    { id: 'famiglia', kind: 'collage', script: 'La famiglia è tutto', title: 'Family Is Everything', body: 'Joe, Isabella, Giovanni & Josephine — plus the crew we call family.', photos: ['assets/family/famiglia-3.jpg', 'assets/family/famiglia-2.jpg', 'assets/family/famiglia-4.jpg', 'assets/family/famiglia-6.jpg'] },
    { id: 'reel-pizza', tv: 1, kind: 'reel', script: 'Round, square, red or white', title: 'Pizza, Pizza, Pizza!', photos: ['assets/food/pepperoni-pie.jpg', 'assets/food/square-pie-3.jpg', 'assets/food/golden-pie.jpg', 'assets/food/chicken-caesar-pizza.jpg', 'assets/food/mushroom-pie.jpg', 'assets/food/sauce-pie.jpg', 'assets/food/meat-lovers-pizza.jpg', 'assets/food/square-pie-2.jpg', 'assets/food/philly-cheesesteak-pizza.jpg', 'assets/food/tomato-pie.jpg', 'assets/food/chicken-marsala-pizza.jpg', 'assets/food/works-pizza.jpg', 'assets/food/square-pie.jpg', 'assets/food/tomato-basil-pizza.jpg', 'assets/food/bianca-pizza.jpg'] },
    { id: 'reel-subs', tv: 1, kind: 'reel', script: 'On bread we bake every day', title: 'Subs & Sandwiches', photos: ['assets/food/italian-sub.jpg', 'assets/food/chicken-parm-sub.jpg', 'assets/food/grilled-chicken-focaccia.jpg', 'assets/food/sandwich-spread.jpg', 'assets/food/panini-spread.jpg', 'assets/food/cheesesteak.jpg'] },
    { id: 'reel-dinner', tv: 2, kind: 'reel', script: 'Straight from our kitchen', title: 'Dinner Is Served', photos: ['assets/food/chicken-marsala.jpg', 'assets/food/frutta-di-mare.jpg', 'assets/food/lasagna.jpg', 'assets/food/meatballs.jpg', 'assets/food/shrimp-linguini.jpg', 'assets/food/penne-vodka-plated.jpg', 'assets/food/chicken-pasta.jpg', 'assets/food/chicken-margherita.jpg', 'assets/food/spaghetti-meatballs.jpg', 'assets/food/baked-ziti.jpg', 'assets/food/chicken-parm.jpg', 'assets/food/alfredo.jpg', 'assets/food/meat-sauce.jpg', 'assets/food/broccoli-sausage.jpg', 'assets/food/mammas-tomato-sauce.jpg'] },
    { id: 'reel-apps', tv: 1, kind: 'reel', script: 'Start with something good', title: 'Apps & Sides', photos: ['assets/food/fried-calamari.jpg', 'assets/food/wings.jpg', 'assets/food/mozzarella-sticks.jpg', 'assets/food/garlic-bread.jpg', 'assets/food/pizza-fries.jpg', 'assets/food/provolone-wheel.jpg', 'assets/food/ham-cheese-roll.jpg', 'assets/food/stromboli-ring.jpg'] },
    { id: 'reel-salads', tv: 2, kind: 'reel', script: 'Something lighter', title: 'Soups & Salads', photos: ['assets/food/antipasto.jpg', 'assets/food/chefs-salad.jpg', 'assets/food/tortellini-brodo.jpg', 'assets/food/caesar-salad.jpg', 'assets/food/stracciatella.jpg'] },
    { id: 'album-1', tv: 1, kind: 'reel', album: true, script: 'Through the years', title: 'Family Album', photos: ['assets/album/a01.jpg', 'assets/album/a02.jpg', 'assets/album/a09.jpg', 'assets/album/a04.jpg', 'assets/album/a05.jpg', 'assets/album/a06.jpg', 'assets/album/a08.jpg', 'assets/album/a15.jpg'] },
    { id: 'album-2', tv: 2, kind: 'reel', album: true, script: 'Through the years', title: 'Family Album', photos: ['assets/album/a07.jpg', 'assets/album/a03.jpg', 'assets/album/a11.jpg', 'assets/album/a10.jpg', 'assets/album/a12.jpg', 'assets/album/a13.jpg', 'assets/album/a14.jpg', 'assets/album/rainbow.jpg'] },
    { id: 'reel-catering', kind: 'reel', script: 'Big jobs, same family recipes', title: 'Catering, Big & Small', photos: ['assets/catering/c-crew.jpg', 'assets/catering/c-pc1.jpg', 'assets/catering/c-pc3.jpg', 'assets/catering/c-ps4.jpg', 'assets/catering/c-line.jpg', 'assets/catering/c-pc5.jpg', 'assets/catering/c-ps1.jpg', 'assets/catering/c-meal.jpg', 'assets/catering/c-ps3.jpg', 'assets/catering/c-moment.jpg', 'assets/catering/c-ps5.jpg', 'assets/catering/c-v2.jpg'] },
    { id: 'reel-trucks', kind: 'reel', script: 'New Jersey\'s famous', title: 'Panatieri\'s On Wheels', photos: ['assets/catering/t-v2.jpg', 'assets/catering/t-v3.jpg', 'assets/catering/t-trucks.jpg', 'assets/catering/t-v4.jpg', 'assets/catering/t-band.jpg', 'assets/catering/t-v1.jpg', 'assets/catering/t-v5.jpg'] },
    { id: 'crew', kind: 'collage', script: 'The faces behind your food', title: 'Our Crew', body: 'Say ciao next time you\'re in — we\'re the ones making it fresh.', photos: ['assets/family/crew-2.jpg', 'assets/family/crew-1.jpg', 'assets/family/crew-3.jpg', 'assets/family/crew-4.jpg'] },
    { id: 'visit', kind: 'fun', script: 'Come see us', title: '268 Route 202/31', body: 'Flemington, NJ\n908\u2011788\u20113739', photo: 'assets/food/storefront.jpg', cap: 'Panatieri\'s Flemington', sticker: 'CIAO!' },
    { id: 'frisella', hidden: true, kind: 'fun', script: 'Did you know?', title: 'Frisella', body: 'It\'s "the original bruschetta Italiana." Ask for it at the counter!', sticker: 'ASK!' },
    { id: 'next-door', kind: 'collage', script: 'Wondering what\'s next door?', title: 'Our Catering Kitchen', body: 'We expanded to cook for big jobs — feeding up to 2,000 people a day. Planning something big? Ask us.', photos: ['assets/catering/tent-crowd.jpg', 'assets/catering/crew-truck.jpg', 'assets/catering/meals.jpg', 'assets/catering/grill.jpg'] },
    { id: 'lunch', kind: 'lunch', lunchOnly: true, script: 'It\'s lunchtime!', title: 'Lunch 11–3', body: 'Pasta, chicken & eggplant lunch plates — served with salad & bread.', photo: 'assets/food/chicken-margherita.jpg', sticker: 'LUNCH!' },
  ],

  // Your own videos go here once they arrive, e.g.
  // { id: 'dough', src: 'assets/video/dough.mp4', tv: 'both' },
  videos: [],
};
