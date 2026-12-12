/* Stock catalog: what a household keeps, by cuisine base (CAT_DSL), setup choices, catOn/catMatch.
   One line per item in the CAT_DSL text block. Add or retune items here.
   Part of the shared page scope: plain script, no module wrapper. See ARCHITECTURE.md for load order. */
'use strict';

function stepFor(cap, count) { if (count) return 1; return cap <= 30 ? 1 : cap <= 150 ? 5 : cap <= 400 ? 10 : cap <= 1000 ? 25 : cap <= 3000 ? 50 : cap <= 6000 ? 100 : 250; }
  function slug(t) { return t.toLowerCase().replace(/[^a-z0-9]+/g, '').slice(0, 14) || 'item'; }
  // ================= Stock catalog: what a household keeps, by cuisine base. Plain names (everything is halal). =================
var CAT_DSL = `@lentils jar 1000
Moong whole (sabut);#6E8A3A;;;dpba
Masoor whole (sabut);#7A5A3A;;;dpb
Red lentils (split);#E8733F;;;a k u c
Green lentils;#7A8A4A;;;kuc
Brown lentils;#6A4A2A;;;auc-
Chickpeas dried;#E7CF9A;;;a k u c
Lobia (black-eyed peas);#E7D3A5;;;dpb
Matar (dried peas);#9DB46A;;;dpbk
Split peas yellow;#E2C95A;;;kuc
Split peas green;#8FB05A;;;kuc
Horse gram (kulthi);#7A5A3A;;;d-
Moth beans;#B58A4A;;;d-
Fava beans (foul);#8A6A3A;;;a
Black beans;#2B2420;;;uc
Pinto beans;#C9A67A;;;uc
Navy beans;#F0E8D0;;;kuc
Kidney beans light;#C0654A;;;kuc
Butter beans;#EFE6C8;;;kuc-
Chitra rajma;#B5654A;1500;;dpb-
Mung dal chilka;#9DAF4A;;;dpb-
@grains jar 1000
Brown rice;#C9A878;;;*
Quinoa;#E7D3A0;;;uc-
Couscous;#F0DFA8;;;ak uc
Bulgur;#C9A05A;;;a
Freekeh;#8A8A4A;;;a-
Barley (jau);#D9C18A;;;a d k
Pearl barley;#E3D3A0;;;k
Jowar;#E3C98A;;;d-
Bajra;#B79A66;;;d-
Foxtail millet;#E8C45A;;;d-
Dalia (broken wheat);#E0C48A;;;dpb
Sabudana (tapioca pearls);#F5F0E4;;;dpb
Rolled oats;#E8DCC0;;;kuc
Pasta (spaghetti);#EBCB7A;;;*
Pasta (penne);#E8C070;;;*
Egg noodles;#F0D58A;;;*-
Rice noodles;#F2EEE0;;;*-
Macaroni;#F2D08A;;;uck
Cornflakes;#E8B85A;;;kuc
Muesli;#C9A878;;;kuc-
@flours jar 2000
Corn flour (makki);#F0D66A;;;dpb
Cornstarch;#F7F3E8;500;;*
Self-raising flour;#F2E8D2;;;k
Bread flour;#F2E6C8;;;kuc
Whole wheat flour;#EBD6A4;;;uc
Semolina (fine);#EED38A;;;a k
Jowar flour;#E3D2A8;;;d-
Bajra flour;#BFA87A;;;d-
Multigrain atta;#C9A56A;;;d-
Sattu;#C9A06A;;;db-
Kuttu atta;#B9852A;;;d-
Almond flour;#E5D2AA;500;;uc-
Chapati flour (fine atta);#E2C58A;;;pb
Singhara atta;#E8DEC8;;;d-
@sacksL sack 5000
Brown rice (5 kg);#C9A878;;;uc-
Idli rice (5 kg);#EFE6CC;;;d-
Parboiled rice (10 kg);#E8D49A;10000;;dpb
Jasmine rice (5 kg);#F4EEDD;;;*-
Long grain rice (5 kg);#F1E7CB;;;kuc
Egyptian rice (5 kg);#F0E6CF;;;a
@sacksR sack 5000
Jaggery (5 kg);#B8772C;;;d-
Potato sack (10 lb);#C9A66A;4500;;kuc
@tea tin 250
Black tea (loose);#4A2E1C;500;;dpb
Karak chai tea;#6A3A22;500;;ap
Coffee beans;#4B2A18;500;;*
Ground coffee;#4B2A18;500;;uck
Arabic coffee (cardamom);#6A4A2A;250;;a
Turkish coffee;#3A2218;250;;a
Hot chocolate;#6B3F22;500;;kuc
Horlicks;#C8A878;500;;dpbk-
Bournvita;#6B3F22;500;;d-
Milo;#6A8A3A;400;;b-
Mint tea;#7FB05A;100;;a-
Hibiscus tea;#9B2742;100;;a-
Cardamom (tea masala);#8A5A2A;100;;dp-
Tang;#F29A2E;500;;a-
Juice crystals;#E8732F;500;;a-
@sauces jar 400
Ketchup;#C0392B;;;*
Mustard (yellow);#D9B22A;;;uck c
Mayonnaise;#FFF6DA;;;*
Soy sauce;#3A1C0C;500;bottle;*
Hot sauce;#B02A1E;300;bottle;uck c
Worcestershire sauce;#4A2A18;300;bottle;kuc-
BBQ sauce;#6A2A1E;;;uc
Brown sauce (HP);#5A3018;;;k
Salad cream;#F2E6B2;;;k-
Tahini;#D9B67A;;;a c-
Harissa;#B52A1E;;;a-
Pomegranate molasses;#5A1A24;300;bottle;a-
Green chili sauce;#6A8A2E;;;dpb
Schezwan sauce;#B03A1E;;;d-
Sriracha;#C0301E;;bottle;uc-
Mango pickle;#C9862B;;;dpb
Mixed pickle;#A8772A;;;dpb
Lime pickle;#B8962A;;;dpb
Mint chutney;#5A9A3A;;;dpb-
Tamarind chutney;#6A3A1E;;;dpb-
Tamarind paste;#5A3018;;;dpb a
Peanut butter;#C9923A;;;kuc
Jam (strawberry);#9B2742;;;kuc
Honey;#E5A62A;;;*
Maple syrup;#A86A1E;300;bottle;uc
Pasta sauce;#C0392B;;;kuc
Vinegar (white);#E9E2C9;500;bottle;*
Apple cider vinegar;#C9A05A;500;bottle;*-
Olives (jar);#6A7A3A;;;a k uc
Pickled turnips;#E0A0B0;;;a-
Hummus (jar);#E8C98A;;;a-
@snacks tin 500
Digestive biscuits;#C9A06A;;;kuc
Tea biscuits;#D9B87A;;;dpbk-
Marie biscuits;#E8D4A0;;;dpb
Cream biscuits;#E8C888;;;*-
Cookies;#B8825A;;;uc
Crackers;#E3C88A;;;*
Chips (potato);#E8C95A;;;*
Tortilla chips;#E3B24A;;;uc
Popcorn kernels;#F2E4A8;;;uc-
Pretzels;#B8783A;;;uc-
Peanuts roasted;#C9923A;;;*
Trail mix;#9A6A3A;;;uc-
Granola bars;#B8923A;;;uc
Namkeen mix;#E0A83A;;;dpb
Bombay mix;#D9A03A;;;k-
Murukku;#E2B44A;;;d-
Khakra;#D9B56A;;;d-
Makhana (fox nuts);#F2EBD8;;;d-
Papad;#E8D49A;;;dpb
Mamra / murmura mix;#F0E4C0;;;dpb-
Roasted chana;#C9A06A;;;dpb
Rusk;#C9985A;;;dpb
Chocolate bars;#4A2A1C;;;*-
Turkish delight;#E8B8C0;;;a-
Maamoul / date cookies;#C99A5A;;;a-
Rice cakes;#F0E6CC;;;uc-
@oils bottle 1000
Vegetable oil;#E8C860;;;*
Canola oil;#E8D060;;;uc
Extra virgin olive oil;#9A9A3A;;;a k uc
Cooking spray;#E8E0B8;;;uc-
Sesame oil;#C98A1F;;;d-
Groundnut oil;#E8B83C;;;dpb-
Rice bran oil;#E8C860;;;d-
Corn oil;#F0D060;;;a-
Desi ghee (tin);#F2C14E;;can;dpb
Butter ghee;#F2D060;;can;d-
Vinegar cooking;#E9E2C9;500;;k-
Sesame oil toasted;#8A5A1A;250;;*-
@wspices jar 150
Cumin seeds (jeera);#9C7A45;;;*
Coriander seeds;#C9A858;;;*
Black pepper whole;#3A2F28;;;*
Cinnamon sticks;#8A5A2A;;;*
Green cardamom;#7A9A4A;;;*
Black cardamom;#4A2E1A;60;;dpb a
Cloves;#4A2E1A;100;;*
Bay leaves;#8A9A5A;;;*
Fennel seeds;#B8B86A;;;dpba
Fenugreek seeds;#C9A04A;;;dpba
Nigella seeds (kalonji);#2B2420;;;dpba
Poppy seeds (khus khus);#EFE6D2;100;;dpb
Sesame seeds;#E8D8A8;;;*
Flaxseed;#8A5A2A;;;uck c-
Chia seeds;#6A5A4A;;;uc-
Mustard seeds (black);#3A3026;;;dpb
Mustard seeds (yellow);#D9B22A;;;uc-
Cumin whole (black);#2B2420;;;dp-
Dry red chilies;#B81D2E;;;*
Saffron;#E8731F;5;;*
Dried curry leaves;#5E7A3A;30;;dpb
Dried mint;#6A8A4A;80;;a
Dried thyme (zaatar herb);#6A7A4A;80;;a
Dried oregano;#7A8A4A;60;;*
Dried basil;#6A8A4A;50;;kuc
Whole allspice;#5A3A22;80;;a
Dried rose petals;#C0507A;50;;a-
Dried lime (loomi);#5A4A2A;100;;a
Mastic;#E8E0B8;30;;a-
Juniper berries;#3A3A5A;50;;k-
Pink peppercorns;#C07A8A;60;;uc-
Dried rosemary;#5A6A3A;50;;kuc
Dried parsley;#6A9A4A;40;;kuc
Sumac;#9A2A3A;100;;a-
Carom (ajwain);#B8A86A;;;dpb
Asafoetida lumps;#C9A858;30;;d-
Panch phoron;#8A7A4A;100;;b
Wild mountain pepper (jaiphal);#7A4A2A;;;d-
Stone flower (dagad phool);#6A5A3A;30;;d-
@gspices tin 150
Turmeric powder;#E8A81E;;;*
Red chili powder;#C0261F;;;*
Kashmiri chili powder;#B8201F;;;dpb
Coriander powder;#C9A858;;;*
Cumin powder;#9C7A45;;;*
Garam masala;#8A5A2A;;;dpba
Chaat masala;#C98A4A;;;dpb
Biryani masala;#B8742A;;;dpba
Tandoori masala;#C0501F;;;dpbk
Chicken masala;#C0662A;;;dpb
Meat masala;#B8582A;;;dpb
Nihari masala;#A8542A;;;p b-
Karahi masala;#B8522A;;;p-
Pav bhaji masala;#B5421E;;;d-
Sambar powder;#B8742A;;;d-
Rasam powder;#B5552A;;;d-
Chole masala;#9A4A2A;;;dpb
Kitchen king masala;#B8742A;;;d-
Amchur (dry mango);#D9B87A;;;dpb
Hing (asafoetida powder);#C9A858;50;;dpb
Black salt (kala namak);#6A4A5A;;;dpb
Ginger powder (sonth);#D8B77A;;;dpb
Garlic powder;#EBD8A8;;;*
Onion powder;#EAD8B8;;;uck c
Paprika;#C0301E;;;*
Smoked paprika;#A8301E;;;uc
Black pepper powder;#3A2F28;;;*
White pepper;#D9C8A8;;;a k-
Cinnamon powder;#9A5A2A;;;*
Cardamom powder;#9AAA6A;;;dpba
Nutmeg powder;#8A5A3A;;;*
Cloves powder;#5A3A22;;;dp-
Seven spice (baharat);#8A5A2A;;;a
Ras el hanout;#A8582A;;;a-
Zaatar;#7A8A4A;;;a
Cumin & coriander (dhana jeera);#A88A4A;;;dpb-
Italian seasoning;#7A8A4A;60;;kuc
Chili flakes;#C0301E;;;*
Cayenne pepper;#C0301E;;;uc-
Curry powder;#D9A02A;;;k uc
Chili powder (Tex-Mex);#B8421E;;;uc-
Cajun seasoning;#B8602A;;;uc-
Mixed herbs;#7A8A4A;50;;k
Mixed spice (UK);#9A5A2A;;;k-
Fine salt;#F7F7F2;500;;*
Table salt;#F7F7F2;1000;;*
Sea salt flakes;#F2F2EE;250;;kuc-
@baking jar 500
Plain flour (baking);#F2E6C8;1000;;*
Granulated sugar;#EDE7DA;1000;;*
Brown sugar;#B88A4A;;;*
Icing sugar;#F7F5F0;;;*
Caster sugar;#F0EAD8;;;k
Baking soda;#F2F2F0;;;*
Cocoa powder;#4A2E1C;;;*
Chocolate chips;#4A2A1C;;;uc
Cooking chocolate;#3A2218;;;kuc-
Cornstarch (baking);#F7F3E8;;;uc-
Condensed milk;#F7EBC8;;can;*
Evaporated milk;#F0E6C8;;can;*
Milk powder;#F5EFDD;;;dpba
Custard powder;#F2D86A;;;dpbk
Rose water;#E8B8C0;250;bottle;adp
Orange blossom water;#F0D8A8;250;bottle;a-
Dates (Medjool);#5A3018;;;*
Dried apricots;#E0902A;;;a k uc
Almonds;#D9B787;;;*
Cashews;#E8D4A0;;;*
Pistachios;#9DB46A;;;*
Walnuts;#B08A5A;;;*
Pecans;#8A5A2A;;;uc-
Hazelnuts;#B88A4A;;;k uc-
Pine nuts;#EBD8A8;100;;a-
Raisins;#6A3A2A;;;*
Sultanas;#C99A3A;;;k
Dried cranberries;#B02A3A;;;uc
Desiccated coconut;#F7F3E8;;;*
Dried figs;#7A5A4A;;;a-
Jaggery (gur);#B8772C;;;dpb
Maple / golden syrup;#C98A2A;400;bottle;k-
Molasses;#3A2010;300;bottle;uc-
Vermicelli (seviyan);#EEDDB8;;;dpb a
@small jar 100
Masala packet (pav bhaji);#B3341F;100;;dpb
Chaat masala sachet;#D9552B;50;;dpb
Garam masala packet;#6E3B1F;100;;dpba
Biryani masala packet;#7A3320;50;;dpba
Sambar masala packet;#B5651D;100;;dpb
Chole masala packet;#6E3B1F;100;;dpb
Rasam powder packet;#B5552A;100;;dpb-
Tandoori masala packet;#C7452B;50;;dpba
Paneer masala packet;#C9792A;50;;dpb-
Meat masala packet;#8E2A1C;100;;dpba
Green tea bags;#7A9A4A;50;;*
Black tea bags;#5A3A22;100;;*
Peppermint tea bags;#7FB05A;50;;*-
Lemon ginger tea bags;#D9B84A;50;;*-
Masala chai sachets;#8A5A2A;100;;dpb
Tulsi tea bags;#5E7A3A;50;;d-
Vanilla sugar sachets;#F2E6C8;50;;*
Jelly crystals;#D94A6A;100;;*-
Saffron (kesar);#E8731F;5;;*
Custard powder sachets;#F2D86A;50;;*-
Cocoa sachets;#4A2E1C;50;;*-
Hot chocolate sachets;#6B3F22;100;;*-
Instant coffee sachets;#4B2A18;50;;*-
ORS sachets;#E8E0C8;50;;*-
Cumin seeds (refill);#8A6A3A;100;;dpba
Coriander seeds (refill);#B58A3A;100;;dpba
Cloves (refill);#4A2E1A;50;;dpba
Green cardamom (refill);#7C8A3A;50;;dpba
Black pepper (refill);#2B2420;100;;*
Cinnamon sticks (refill);#8A4A22;50;;dpba
Rainbow sprinkles;#E87A9A;100;;*
Food colour (green);#4A9A4A;30;;*
Food colour (yellow);#E8C23A;30;;*
Cake gel;#E8B8C0;50;;*-
Edible glitter;#E8D9A8;20;;*-
Cream of tartar;#F5F5F0;50;;*-
Almond essence;#D9B787;30;;*-
Mini chocolate chips;#4A2A1C;100;;*-
Cornflour sachets;#F7F3E8;50;;*-
Small cocoa tin;#4A2E1C;100;;*-
Edible rose petals;#C0507A;20;;ap-
Poppy seeds sachet;#EFE6D2;50;;dp-
Panch phoron sachet;#8A6A3A;50;;b-
Dry mango (amchur) sachet;#D8B54E;50;;dp-
Nutmeg and mace sachet;#8A5A2A;20;;dpba-
Star anise sachet;#6A3A1A;20;;dpba-
Kewra water sachet;#E8E0C8;30;;dp-
Citric acid sachets;#F7F3E8;50;;*-
Chicken stock cubes;#E3B44A;80;;*
Vegetable stock cubes;#8AA03A;80;;*
Gelatine sachets;#E8D9B8;40;;*
Baking powder sachets;#F2F2EC;60;;*
Instant yeast sachets;#E9D9A6;50;;*
Vanilla pods;#2A1C14;10;;*
Dried oregano;#6E8A3A;20;;*
Dried basil;#4E8A3A;20;;*
Dried thyme;#7A8A4A;20;;*
Chilli flakes;#C9301E;40;;*
Dried parsley;#5A9A3A;15;;*
Garlic granules;#E8DCB8;50;;*
Onion granules;#E3C98A;50;;*
Smoked paprika sachet;#B02A1A;40;;*
Mustard powder;#E6B422;50;;*
Curry powder sachet;#D9A22A;50;;*
Fenugreek seeds (refill);#C9A23A;50;;dpba
Ajwain (refill);#9A8A4A;40;;dpba
Nigella seeds (refill);#2A2420;40;;dpba
Fennel seeds (refill);#A8A25A;50;;dpba
Sesame seeds (refill);#EADFB8;50;;*
Dried bay leaves;#6E7A3A;10;;*
Mixed herbs;#6A9A4A;20;;*
Italian seasoning;#7A9A3A;25;;*
Taco seasoning;#C9622A;40;;*
Fajita seasoning;#D98A2A;40;;*
@canned can 400
Chopped tomatoes;#D9473B;;;*
Tomato paste;#B8301E;200;;*
Chickpeas (canned);#E0B35C;;;*
Black beans (canned);#2B2420;;;uc
Kidney beans (canned);#8E3B2E;;;*
Baked beans;#C9552B;;;kuc
Fava beans (ful medames);#8A6A3A;;;a
Sweet corn;#F2D23C;;;*
Coconut milk;#F7F4EA;;;*
Coconut cream;#F7F4EA;;;dpb-
Tuna;#D9A5A0;160;;*
Sardines;#9AA8B0;120;;*-
Cream of mushroom soup;#C9B48A;;;uc-
Tomato soup;#D9473B;;;kuc
Mango pulp;#F2A62B;850;;dpb
Pineapple slices;#F2D86A;;;*-
Evaporated tomatoes;#B8301E;;;a-
Green peas (canned);#7DB05A;;;*-
Mushrooms (canned);#C9B48A;;;*-
Grape leaves;#6A8A3A;;;a-
Mixed beans;#B8754A;;;uck c-
Lentil soup;#C98A3A;;;*-
Jackfruit (young);#D8C97A;;;db-
@produce bin 2000
Onions;#D9A66A;;;*
Tomatoes;#D9473B;;;*
Potatoes;#C9A66A;;;*
Garlic;#EFE6D6;500;;*
Ginger;#D8B77A;500;;*
Lemons;#F2D83C;;;*
Sweet potatoes;#C98A5A;;;*
Shallots;#B5658A;;;dpb a-
Red onions;#9A2A5A;;;*-
Butternut squash;#D98A3A;;;uck c-
Plantain / raw banana;#8AAA4A;;;db-
Yam (suran);#8A6A4A;;;d-
Raw mango;#8AAA3A;;;dpb-
Bananas;#F2D23C;;;*
Apples;#C0392B;;;*
Oranges;#F29A2E;;;*
Pomegranates;#B02A3A;;;a d-
Watermelon half;#D9473B;;;*-
@cabB box 500
>Breakfast cereals
Muesli;#B8864A;750
Granola;#C9964E;500
Bran flakes;#A8743A;500
--
Honey puffs;#E8B83A;400
Choco rice pops;#6B4226;450
Wheat biscuits;#D9B66A;430
--
Family cornflakes;#D94A2B;750
Big porridge oats;#C9A66B;1000
>Baking trays & tins
Baking trays;#8A8D90;4c;tray
Muffin tins;#6F7378;3c;tray
Loaf tins;#7C8084;3c;tray
>Foil & cling film
Aluminium foil;#C9CDD2;6c;roll
Cling film;#BFD8E0;6c;roll
Baking parchment;#E6DCC0;4c;roll
>Freezer & bin bags
Freezer bags;#6AA0D0;4c;flat
Sandwich bags;#E8E4D8;4c;flat
Bin liners;#3A3A3E;5c;roll
>Pasta & noodles
Spaghetti;#E8C76A;500
Penne;#E3B455;500
Fusilli;#D9A648;500
--
Lasagne sheets;#EBD08A;500
Egg noodles;#F0D060;400
Instant noodles carton;#D9462B;600
>Tea & coffee boxes
Tea bags box;#4A6B3A;250;flat
Green tea box;#7A9A4A;100;flat
Coffee capsules box;#3A2418;120;flat
>Flour & sugar bags
Plain flour bag;#F2EBD8;1500;pack
Self-raising flour bag;#EFE3C0;1500;pack
Caster sugar bag;#F5F5F0;1000;pack
--
Brown sugar bag;#B8864A;1000;pack
Icing sugar bag;#F8F4F0;500;pack
Semolina bag;#E8D08A;1000;pack
--
Cornmeal bag;#E6C040;1000;pack
Rice flour bag;#F5F0E5;1000;pack
>Biscuit boxes
Digestive biscuits;#C9923E;400;flat
Cream crackers;#E3C58A;300;flat
Shortbread fingers;#D9A64A;350;flat
>Snack boxes
Cracker thins;#D9B06A;200;flat
Rice cakes;#E8D9B0;130;flat
Granola bars box;#8A5A2A;240;flat
>Cake & pancake mixes
Vanilla cake mix;#F2D86A;500;flat
Brownie mix;#4A2A1C;400;flat
Pancake mix;#E8C060;500;flat
>Spare oils & vinegars
Sunflower oil (spare);#E8C23A;1000;bottle
Olive oil (spare);#8A9A3A;1000;bottle
Rapeseed oil (spare);#D9C23A;1000;bottle
White vinegar;#EDEBE0;500;bottle
--
Apple cider vinegar;#C9923E;500;bottle
Soy sauce (spare);#3A2418;500;bottle
Sesame oil (spare);#B8782A;250;bottle
>Soup & gravy boxes
Gravy granules;#8A5A2A;250;flat
Cup-a-soup box;#C9923E;120;flat
Stock pots box;#7A9A3A;100;flat
>Spare cans
Baked beans (spare);#D9552B;400;can
Sweetcorn (spare);#E8C23A;340;can
Tuna (spare);#4A7AA0;185;can
Coconut milk (spare);#F0EBDD;400;can
--
Chickpeas tin (spare);#D9B060;400;can
Kidney beans tin (spare);#8A2A22;400;can
Plum tomatoes (spare);#D9473B;400;can
--
Evaporated milk;#F2E6C8;410;can
Condensed milk;#F0E0B0;397;can
Mushroom soup;#C9B08A;400;can
>Instant noodle packs
Noodle cups box;#D9462B;350;flat
Miso soup box;#B8864A;90;flat
Rice noodle sheets;#EEE6D0;300;flat
>Dessert mixes
Custard powder box;#F2D86A;300;flat
Jelly box;#D94A6A;135;flat
Blancmange mix;#F0D0D0;140;flat
>Baking boxes
Baking powder box;#E8E8E8;200;flat
Cocoa box;#4A2E1C;250;flat
Cupcake cases box;#E87A9A;100;flat
@cabL box 500
>Cake & muffin tins
Cake tins;#8A8D90;3c;tray
Muffin trays;#6F7378;3c;tray
>Spare wraps & bags
Spare foil rolls;#C9CDD2;4c;roll
Spare cling film;#BFD8E0;4c;roll
Zip-lock bags;#6AA0D0;3c;flat
>Biscuit tin spares
Chocolate biscuits;#6B3F22;300;flat
Tea biscuits;#D9A64A;400;flat
>Pots & pans
Stock pots;#9AA0A6;3c;pot
Saucepans;#B8BCC2;4c;pot
--
Kadai (wok);#2E2E32;3c;pot
Tawa griddle;#3A3A3E;3c;pot
>Hot drinks boxes
Chai sachets box;#8A5A2A;100;flat
Hot chocolate box;#6B3F22;300;flat
>Squash & syrups
Orange squash;#E8821E;1000;bottle
Blackcurrant squash;#4A2A5A;1000;bottle
Rose syrup;#D9507A;750;bottle
--
Malted drink jar;#8A5A2A;400;jar
Drinking chocolate tin;#5A3220;500;tin
>Bread drawer
Sliced white loaf;#EAD9B0;800;pillow
Brown bread loaf;#B8864A;800;pillow
Pav buns;#E3C58A;400;pillow
>Wraps & flatbreads
Tortilla wraps;#E8D9B0;360;pillow
Pita bread;#E3C58A;320;pillow
Naan breads;#D9B06A;300;pillow
>Rusks & cakes
Rusk box (spare);#E0B26A;500;flat
Swiss roll;#6B3F22;250;flat
>Spare sauces & pickles
Ketchup (spare);#C9301E;700;bottle
Chilli sauce (spare);#B02A1A;300;bottle
Mayonnaise (spare);#F0E6C0;500;jar
Mustard (spare);#E6B422;200;jar
--
Mango pickle (spare);#C9791E;400;jar
Lime pickle (spare);#6E7A2A;400;jar
Strawberry jam (spare);#B02A3A;450;jar
>Packet mixes
Instant gravy mix;#8A5A2A;200;flat
Soup mix box;#C9923E;180;flat
>Salt, sugar & cornflour
Table salt box;#E8E8F0;750;box
Sugar cubes box;#F2EEE6;500;box
Cornflour box;#F2E6B8;500;box
--
Baking soda (big);#F5F5F0;500;tin
Rock salt bag;#E6DCD0;1000;pack
@cabR box 500
>Roasting tins & racks
Roasting tins;#8A8D90;3c;tray
Cooling racks;#B8BCC2;3c;tray
>Catering foil & film
Catering foil;#C9CDD2;3c;roll
Catering cling film;#BFD8E0;3c;roll
>Masala boxes
Masala sachets multipack;#B3341F;200;flat
Tea masala box;#8A5A2A;150;flat
>Ghee, honey & spreads
Ghee tin (spare);#E8C23A;1000;tin
Honey jar (spare);#D9A22A;500;jar
Peanut butter (spare);#B8782A;500;jar
--
Chocolate spread;#6B3F22;400;jar
Tahini jar;#E3D0A0;400;jar
Coconut oil jar;#F2EEE0;500;jar
>Spice multipacks
Whole spice multipack;#8A6A3A;300;flat
Seasoning multipack;#C9622A;250;flat
>Seeds & nuts
Sunflower seeds;#D9B04A;500;jar
Pumpkin seeds;#6E8A3A;500;jar
Chia seeds;#4A3A2E;500;jar
--
Flax seeds;#8A5A2A;500;jar
Walnuts jar;#B8864A;400;jar
>Baking sundries
Cupcake cases;#E87A9A;100;flat
Cake decorating box;#D9507A;150;flat
@frz1 bag 1000
Chicken (whole pieces);#E7EEF3;2000;;*
Chicken breast;#E9E3DA;2000;;kuc
Chicken wings;#E3D8C8;1500;;uc-
Peas;#5DAE5A;;;*
Mixed vegetables;#7DB05A;;;*
Sweet corn kernels;#F2D23C;;;*
Spinach (frozen);#3E8F4A;;;d a
Green beans (frozen);#5EA04A;;;*-
Cauliflower florets;#EFEBD8;;;*-
Okra (frozen);#6FAE4E;;;dpb-
Berries mix;#8E2A5A;;;uck c
Mango chunks;#F0A62B;;;*-
Parathas;#E8C07A;6c;;dpb
Roti / chapati;#E8D09A;12c;;dpb
Naan;#E8C07A;6c;;dpb a
Samosas;#D9A55B;12c;;dpb
Spring rolls;#D9A858;12c;;a *-
Kebabs (seekh);#B8602A;1000;;dpb a
Chicken nuggets;#D9A858;1000;;uc
Fish fillets;#C9D6E0;1000;;*
Shrimp;#E8A890;1000;;*-
French fries;#EBCB6A;1500;;kuc
Pizza (frozen);#D9A04A;;;uc-
Ready dough (puff pastry);#EBDCB0;500;;k uc-
Bread loaf (frozen);#E8D0A0;;;*-
Fish & chips;#D9B85A;;;k-
@frz2 tub 1500
Ice cream;#FFE3EC;;;*
Kulfi;#F6E3B0;6c;;dpb
Beef (frozen);#8E2A3A;1k;meat;*
Lamb (frozen);#9A3A3A;1k;meat;*
Mutton / goat (frozen);#8A2A3A;1k;meat;dpb a
Ground beef (frozen);#A02A3A;1k;meat;*
Ice cubes bag;#DCE8F0;;;*-
Frozen yogurt;#F7EEF0;;;uc-
Gulab jamun (frozen);#A85A2A;;;d-
Biryani (ready);#E0B050;;;dpb-
@shelfA jug 4000
Milk;#FFFFFF;;;*
Juice;#F29A2E;1500;;*
Eggs;#F4EBDD;30c;eggs;*
Almond milk;#F2E6D2;1000;;uc-
Cream (single);#FFF6E0;500;;*-
Laban / ayran;#FBF7EE;1000;;a
Lassi;#FBEFD0;1000;;dpb-
Orange juice;#F29A2E;2000;;*-
Cold drink (cola);#3A1C10;2000;;*-
Water jug;#8CC4E8;1500;;*-
@shelfB tub 500
Dahi (yogurt);#FBF7EE;;;dpb
Greek yogurt;#FBF7EE;;;kuc a
Labneh;#FFFDF2;400;;a
Paneer;#FFFDF2;500;block;dpb
Butter;#F7E08A;250;block;*
Cheese slices;#F5C542;400;block;*
Cheddar;#F2B03A;400;block;kuc
Mozzarella;#FFFBEA;400;block;*
Feta;#FFFDF2;300;block;a
Halloumi;#FFF8DC;250;block;a k
Cream cheese;#FFFDF2;250;block;uc
Sour cream;#FFFEF2;;;uc
Cottage cheese;#FFFDF2;;;uck c-
Tofu;#F5ECD0;;block;*-
Hummus;#E8C98A;;;a
Baba ghanoush;#B8A878;;;a-
Margarine;#F2D060;;block;k-
Leftover curry;#E8B05A;750;;*-
Leftover rice;#F6F0E0;600;;*-
Leftover dal;#E8B05A;750;;dpb-
Marinated chicken;#E0A070;1000;;*-
Dough (atta, ready);#E2C58A;;;dpb-
@shelfC tub 1000
Ground beef;#B3263E;1k;meat;*
Chicken tray;#E9A7A2;1k;meat;*
Lamb chops;#A8303E;1k;meat;*
Goat pieces;#9A2A3A;1k;meat;dpb a
Chicken thighs;#E0A090;1k;meat;*
Whole chicken;#E8B0A0;;;*
Beef steak;#A02A3A;1k;meat;ku c
Beef strips (shawarma);#A83A3A;1k;meat;a
Fish (fresh);#B8C8D0;1k;meat;*-
Beef bacon (halal);#C06A5A;250;;k uc-
Beef sausages (halal);#C07A5A;400;;k uc-
Deli turkey slices;#D9A8A0;200;;uc-
Cut fruit box;#F5A04A;600;;*-
Salad box;#7FB05A;400;;uc-
Cooked chicken;#E9C0A0;;;*-
@door jar 500
Ginger-garlic paste;#D8C48A;;;dpb
Ketchup (door);#C0392B;;;*
Mayonnaise (door);#FFF6DA;;;*
Mustard (door);#D9B22A;;;uck c-
Soy sauce (door);#3A1C0C;;bottle;*-
Chili sauce (door);#B03A1E;;;*
Jam (door);#9B2742;;;kuc
Honey (door);#E5A62A;;;*-
Mango pickle (door);#C9862B;;;dpb
Mint chutney (door);#5A9A3A;;;dpb-
Tamarind chutney (door);#6A3A1E;;;dpb-
Pasta sauce (door);#C0392B;;;kuc-
Salad dressing;#E8D090;;bottle;kuc
Garlic sauce (toum);#FFFDF0;;;a
Tahini (door);#D9B67A;;;a-
Maple syrup (door);#A86A1E;;bottle;uc-
Water bottles;#8CC4E8;1500;bottle;*
Milk (door);#FFFFFF;1000;jug;*-
Pickles (cucumber);#6A8A3A;;;*-
Olive spread;#6A7A3A;;;a-
@drawV bin 1200
Cucumbers;#6FAE4E;;;*
Capsicum / bell peppers;#E0603A;800;;*
Green chilies;#5E9E3A;250;;dpb a
Carrots;#E8892B;;;*
Spinach;#3E8F4A;500;;*
Cauliflower;#EFEBD8;;;*
Okra;#6FAE4E;;;dpb a-
Cabbage;#9DC86A;;;*
Eggplant (brinjal);#5A2A5A;;;*
Green beans;#5EA04A;;;*
Lettuce;#8DC860;;;*
Broccoli;#4A8A3A;;;*
Zucchini;#6A9A4A;;;*
Mushrooms;#D9C8A8;400;;*
Celery;#9AC87A;;;kuc
Beetroot;#8E1F4A;;;*
Radish (mooli);#F2E6EA;;;dpb a
Bottle gourd (lauki);#9AC87A;;;dpb-
Bitter gourd (karela);#4A8A3A;;;dpb-
Ridge gourd (tori);#6AA050;;;d-
Fenugreek leaves (methi);#4A8A3A;;;dpb-
Drumstick (moringa);#7AAA4A;;;d-
Corn on the cob;#F2D23C;;;uc-
Asparagus;#6AAA4A;;;kuc-
@drawH herb 3
Coriander;#4F9A3A;;;*
Mint;#2F8F62;;;*
Parsley;#3E8A3A;;;*
Curry leaves;#3A7A2A;;;dpb
Spring onions;#8DC860;;;*
Dill;#6AAA4A;;;a b-
Basil;#3E8F3A;;;kuc a-
Lemongrass;#BAC86A;;;b-
Grapes;#8A4A8A;800;bin;*
Strawberries;#D93A4A;500;bin;kuc
Blueberries;#4A4A8A;400;bin;uc-
Mangoes (ripe);#F0A62B;1500;bin;dpb
Limes;#8DB63C;500;bin;*
Pears;#BAC86A;1000;bin;kuc-
Figs (fresh);#5A3A5A;400;bin;a-
Grapefruit;#F29A8A;1000;bin;uc-`;
var CUIS = [['d', 'Desi'], ['a', 'Arabic'], ['p', 'Pakistani'], ['b', 'Bangladeshi'], ['k', 'UK'], ['u', 'US'], ['c', 'Canadian']];
var SETUP_KEY = 'wc-setup-v1';
var SETUP = (function () {
  var s = null; try { s = JSON.parse(localStorage.getItem(SETUP_KEY) || 'null'); } catch (e) { }
  if (!s || typeof s !== 'object') s = {};
  s.c = Array.isArray(s.c) && s.c.length ? s.c.filter(function (x) { return /^[dapbkuc]$/.test(x); }) : ['d', 'c'];
  if (!s.c.length) s.c = ['d', 'c'];
  s.n = +s.n > 0 ? Math.min(+s.n, 20) : 2; s.ov = s.ov && typeof s.ov === 'object' ? s.ov : {};
  return s;
})();
var CAT = [], CABHOSTS = {};
(function () {
  var TARE0 = { jar: 180, tin: 90, bottle: 250, sack: 150, can: 60, bag: 0, tub: 0, block: 0, bin: 0, meat: 120, jug: 0, eggs: 0, herb: 0, crate: 0, box: 60, flat: 45, pack: 15, pillow: 15, roll: 0, pot: 0, tray: 0 };
  // round 17: cabinet and drawer stock. Cartons, flat boxes, bags, wrap rolls and cookware are drawn as their own shapes (it.shape) but weigh and count like a tin / bag
  var SHP = { box: 'tin', flat: 'tin', pack: 'bag', pillow: 'bag', roll: 'bag', pot: 'tin', tray: 'tin' };
  var PLACE = { frz1: 'fridge', frz2: 'fridge', shelfA: 'fridge', shelfB: 'fridge', shelfC: 'fridge', door: 'fridge', drawV: 'fridge', drawH: 'fridge' };
  var LIDS = ['#3E7CB1', '#D9473B', '#2E7D5B', '#C0354B', '#E0A02A', '#6A4A9A'];
  function norm(n) { return n.toLowerCase().replace(/\(.*?\)/g, '').replace(/^frozen /, '').replace(/[^a-z0-9]/g, ''); }
  function hash(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0) / 4294967295; }
  function mk(o) {
    var it = { id: o.id, name: o.name, place: PLACE[o.group] || 'pantry', group: o.group, type: SHP[o.type] || o.type, color: o.color, cap: o.cap, per: 1, cuis: o.cuis, opt: !!o.opt };
    if (SHP[o.type]) it.shape = o.type;
    if (o.hi != null) { it.hi = o.hi; it.lv = o.lv; }
    var f = .3 + .7 * hash(o.id);
    if (o.kg) { it.per = 1000; it.cap = 1; it.low = .25; it.step = .25; it.tare = 120; it.amount = Math.max(.25, Math.round(f * 4) / 4); }
    else if (o.count) { it.count = true; it.low = Math.max(1, Math.round(o.cap * .2)); it.step = 1; it.tare = 0; it.amount = Math.max(1, Math.round(o.cap * f)); }
    else if (o.type === 'herb') { it.low = .5; it.step = .25; it.tare = 0; it.amount = Math.max(.5, Math.round(o.cap * f * 4) / 4); }
    else { it.low = Math.round(o.cap * .2); it.step = stepFor(o.cap, false); it.tare = TARE0[o.type] || 0; it.amount = Math.max(it.step, Math.round(o.cap * f / it.step) * it.step); }
    if (o.group === 'small') it.tare = 0;
    if (o.type === 'tub') it.lid = LIDS[Math.floor(hash(o.id + 'l') * LIDS.length)];
    if (o.type === 'jar' && (o.cap <= 200 || it.place === 'fridge')) it.small = true;
    if (o.name.length > 15) { var w = o.name.replace(/\s*\(.*\)/, '').split(' '); it.tag = w.length > 2 ? w.slice(0, 2).join(' ') : w.join(' '); }
    return it;
  }
  // existing hand-made demo items: tag them with the cuisines that use them
  var DC = { oats: '*', maida: '*', sooji: 'dpba', basmati: '*', sona: 'd', attasack: 'dpb', sugar: '*', salt: '*', chai: 'dpb', green: '*', coffee: '*', biscuits: '*', mayo: '*', soya: '*', sunflower: '*', olive: '*', coconutoil: '*', water: '*', chicken: '*', peas: '*', icecream: '*', frozenbeef: '*', milk: '*', juice: '*', eggs: '*', butter: '*', cheese: '*', beef: '*', tray: '*', fwater: '*', fruitbox: '*', coriander: '*', mint: '*', leftover: '*', leftrice: '*' };
  var DG = { small: '*', lentils: 'dpb', grains: 'dpb', flours: 'dpb', sacksL: '*', sacksR: '*', tea: '*', sauces: 'dpb', snacks: 'dpb', oils: '*', wspices: 'dpba', gspices: 'dpba', baking: '*', canned: '*', produce: '*', drawV: '*', drawH: '*', frz1: '*', frz2: '*', shelfA: '*', shelfB: '*', shelfC: '*', door: '*' };
  var RENAME = { chicken: 'Chicken (frozen)', frozenbeef: 'Beef (frozen)', beef: 'Ground beef' };
  var seen = {};
  DEMO.forEach(function (d) {
    if (RENAME[d.id]) d.name = RENAME[d.id];
    d.cuis = DC[d.id] || DG[d.group] || '*'; d.opt = false; seen[d.group + '|' + norm(d.name)] = 1; CAT.push(d);
  });
  var grp = null, dt = 'jar', dcap = 500, ids = {}, hix = -1, lvx = 0;
  CAT_DSL.split('\n').forEach(function (ln) {
    ln = ln.trim(); if (!ln) return;
    if (ln.charAt(0) === '@') { var h = ln.slice(1).split(' '); grp = h[0]; dt = h[1]; dcap = +h[2]; hix = -1; lvx = 0; return; }
    if (ln.charAt(0) === '>') { hix++; lvx = 0; (CABHOSTS[grp] = CABHOSTS[grp] || []).push(ln.slice(1).trim()); return; }   // round 17: a new cabinet / drawer in this group
    if (ln === '--') { lvx++; return; }                                                                                  // next shelf inside the same cabinet

    var p = ln.split(';'), name = p[0].trim(), color = p[1] || '#E9B44C', capS = (p[2] || '').trim(), type = (p[3] || '').trim() || dt, cu = (p[4] || '*').replace(/\s+/g, ''), opt = false;
    if (/-$/.test(cu)) { opt = true; cu = cu.slice(0, -1); }
    var k = grp + '|' + norm(name); if (seen[k]) return; seen[k] = 1;
    var kg = /k$/.test(capS) && capS !== '', count = /c$/.test(capS), cap = capS ? parseFloat(capS) : dcap;
    if (kg) type = 'meat';
    var id = 'c_' + slug(name) + '_' + grp; while (ids[id]) id += 'x'; ids[id] = 1;
    CAT.push(mk({ id: id, name: name, group: grp, type: type, color: color, cap: cap, kg: kg, count: count, cuis: cu, opt: opt, hi: hix >= 0 ? hix : null, lv: lvx }));
  });
})();
function catOn(it) {
  if (SETUP.ov.hasOwnProperty(it.id)) return !!SETUP.ov[it.id];
  if (it.opt) return false;
  return catMatch(it);
}
function catMatch(it) {
  if (it.cuis === '*' || it.cuis.indexOf('*') >= 0) return true;
  for (var i = 0; i < SETUP.c.length; i++) if (it.cuis.indexOf(SETUP.c[i]) >= 0) return true;
  return false;
}
var DEMO_MAP = {}; DEMO.forEach(function (d) { DEMO_MAP[d.id] = 1; });
