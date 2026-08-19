/* ============================================================
   OFFICIAL PUNJAB ELDS ASSESSMENT CHECKLIST DATA
   Source: Early Learning & Development Standards Assessment
   Checklist (QAED / UNICEF), Ages 3, 4 and 5.
   Content, domain names, numbering and wording preserved EXACTLY
   as in the original printed checklist. Do not alter wording.
   ============================================================ */

const ELDS_SCALE = [
  { value: 1, label: "Needs to develop" },
  { value: 2, label: "Developing" },
  { value: 3, label: "Developed" }
];

const ELDS_CHECKLISTS = {
  3: {
    ageLabel: "3-Year-Old Child",
    domains: [
      {
        id: "d1", title: "Domain: 1. Physical Development",
        subdomains: [
          { id: "1.1", title: "1.1 Gross Motor Development",
            standard: "The child should be able to demonstrate coordination of large motor muscles with a purpose of movement.",
            items: [
              ["1.1.1","Walks up and down stairs unassisted."],
              ["1.1.2","Jumps from single step, landing on both feet."],
              ["1.1.3","Kicks a large ball."],
              ["1.1.4","Catches and throws a big ball."],
              ["1.1.5","Tries to pedal a tricycle."],
              ["1.1.6","Climbs on a play equipment."],
              ["1.1.7","Pours water from a jug to a glass."],
              ["1.1.8","Walks, and runs easily changing direction and speed."]
            ]},
          { id: "1.2", title: "1.2 Fine Motor Development",
            standard: "The child should be able to use fingers and hands for different purposes.",
            items: [
              ["1.2.1","Enjoys building with blocks."],
              ["1.2.2","Scribbles and traces different lines and strokes."],
              ["1.2.3","Turns pages of a book one at a time."],
              ["1.2.4","Opens and closes large button and zipper."],
              ["1.2.5","Plays with small objects."],
              ["1.2.6","Opens and closes doors with assistance."],
              ["1.2.7","Holds pencil with thumb and finger grip."]
            ]},
          { id: "1.3", title: "1.3 Sensorimotor Development",
            standard: "The child should be able to demonstrate the use of senses (sight, hearing, smell, taste, touch, etc.) during interaction with environment to guide his/her motions.",
            items: [
              ["1.3.1","Identifies the hard and soft texture."],
              ["1.3.2","Identifies different smells."],
              ["1.3.3","Identifies different tastes (sweet, salty and spicy)."],
              ["1.3.4","Identifies the sounds (loud & soft)."],
              ["1.3.5","Identifies different temperatures (cold & hot)."]
            ]},
          { id: "1.4", title: "1.4 Health, Nutrition, Personal Care, and Hygiene",
            standard: "The child should be able to eat a variety of nutritious foods.",
            items: [
              ["1.4.1","Washes and dries hands with assistance."],
              ["1.4.2","Brushes teeth and hair with assistance."],
              ["1.4.3","Identifies between healthy and unhealthy food."],
              ["1.4.4","Understands the importance of drinking clean water."],
              ["1.4.5","Cuts paper under supervision."],
              ["1.4.6","Takes care of his/her personal hygiene (wiping running nose, covering mouth and nose while sneezing and yawning)."],
              ["1.4.7","Goes to toilet with assistance."],
              ["1.4.8","Tries to achieve bladder control."]
            ]}
        ]},
      {
        id: "d2", title: "Domain: 2: Social and Emotional Development",
        standard: "Standard 1: Child should be able to adapt feelings and emotions. Standard 2: The child should be able to interact positively with peers.",
        subdomains: [
          { id: "2", title: "Indicators", items: [
            ["2.1","Engages in play with other children."],
            ["2.2","Shows affection towards other children by sharing things."],
            ["2.3","Laughs frequently, is friendly and eager to please."],
            ["2.4","Expresses feelings like happy, sad & angry."],
            ["2.5","Takes care of his/her belongings."],
            ["2.6","Expresses affection towards familiar relations."],
            ["2.7","Names his/her religion."],
            ["2.8","Shares about likes and dislikes."]
          ]}
        ]},
      {
        id: "d3", title: "Domain 3: Cognitive Development",
        subdomains: [
          { id: "3.1", title: "3.1 Logical and Mathematical Reasoning",
            standard: "Children apply strategies to connect prior knowledge, experiential knowledge of a concept to meet the age-appropriate objectives using problem solving skills.",
            items: [
              ["3.1.1","Listens to stories attentively."],
              ["3.1.2","Likes to look at books, read to others and explain pictures."],
              ["3.1.3","Attempts to join dots."],
              ["3.1.4","Builds a tower of eight or more blocks."],
              ["3.1.5","Understands triangle, circle, square and can point to requested shape."],
              ["3.1.6","Places eight to ten pegs in a peg board."],
              ["3.1.7","Recognizes numbers 0-9 and can separate objects/ things etc."],
              ["3.1.8","Identifies and can name primary colours red, blue, green and yellow."]
            ]},
          { id: "3.2", title: "3.2 World Around Us (Science & Social Studies)",
            standard: "Child develops awareness of family and community relations, his/her social roles and responsibilities, and differentiates similarities and differences in people.",
            items: [
              ["3.2.1","Talks about family members."],
              ["3.2.2","Recognizes plants and animals."],
              ["3.2.3","Recognizes living and non-living things."],
              ["3.2.4","Recognizes at least 1- 5 body parts."],
              ["3.2.5","Tells basic weather conditions such as rainy, sunny and cloudy day."],
              ["3.2.6","Makes a queue and waits for his/her turn."],
              ["3.2.7","Mingles with children having diverse abilities."]
            ]},
          { id: "3.3", title: "3.3 Creativity",
            standard: "The child should be able to manifest creativity in daily activities.",
            items: [
              ["3.3.1","Enjoys symbolic play."],
              ["3.3.2","Engages happily in role-play."],
              ["3.3.3","Uses various art techniques such as drawing, colouring, collage and printing to create craft work."]
            ]}
        ]},
      {
        id: "d4", title: "Domain 4: Language and Literacy (Listening, Speaking, Reading, Writing)",
        subdomains: [
          { id: "4.1", title: "4.1 Listening, Speaking",
            standard: "The child should be able to attend, understand and respond to increasingly complex language.",
            items: [
              ["4.1.1","Talks about objects, events and people."],
              ["4.1.2","Expresses feelings in words."],
              ["4.1.3","Talks about surroundings."],
              ["4.1.4","Listens to stories, poems and rhymes with enjoyment."],
              ["4.1.5","Talks about himself/herself and family."],
              ["4.1.6","Listens attentively and follows simple instructions."]
            ]},
          { id: "4.2", title: "4.2 Reading",
            standard: "The Child should be able to recognize and identify letters and make letter-sound connections.",
            items: [
              ["4.2.1","Recognizes letters."],
              ["4.2.2","Recognizes sounds of letters."]
            ]},
          { id: "4.3", title: "4.3 Writing",
            standard: "The Child should be able to learn writing skills and show knowledge of writing conventions; he/she demonstrates an understanding of writing as a means of communication.",
            items: [
              ["4.3.1","Holds writing tools properly to develop pencil grip."],
              ["4.3.2","Joins the dots and tries to write letters (Urdu/English)."]
            ]}
        ]},
      {
        id: "d5", title: "Domain 5: Approaches to Learning",
        standard: "Standard 1: The child should be able to manifest curiosity and interest, to experience and learn new things. Standard 2: The child should be able to take initiative in interactions and activities.",
        subdomains: [
          { id: "5", title: "Indicators", items: [
            ["5.1","Participates in individual and group play."],
            ["5.2","Watches and notices things around him/her."],
            ["5.3","Plays with water or sand pits."],
            ["5.4","Plays with puzzles."],
            ["5.5","Flips through picture books."]
          ]}
        ]}
    ]
  },

  4: {
    ageLabel: "4-Year-Old Child",
    domains: [
      {
        id: "d1", title: "Domain 1: Physical Development",
        subdomains: [
          { id: "1.1", title: "1.1 Gross Motor Development",
            standard: "The child should be able to demonstrate coordination of large motor muscles with a purpose of movement.",
            items: [
              ["1.1.1","Pedals a tricycle / child car, takes turns with confidence."],
              ["1.1.2","Plays safely and comfortably with playground equipment."],
              ["1.1.3","Catches a bounced ball most of the time."],
              ["1.1.4","Maintains body balance by jumping on both feet over small objects."],
              ["1.1.5","Walks up and down carrying objects in one or both hands."],
              ["1.1.6","Takes care of self-space and others."]
            ]},
          { id: "1.2", title: "1.2 Fine Motor Development",
            standard: "The child should be able to use fingers and hands for different purposes.",
            items: [
              ["1.2.1","Builds a tower with ten or more blocks."],
              ["1.2.2","Forms shapes and objects out of clay."],
              ["1.2.3","Holds a crayon or marker using a tripod grasp."],
              ["1.2.4","Threads small wooden beads on a string."]
            ]},
          { id: "1.3", title: "1.3 Sensorimotor Development",
            standard: "The child should be able to demonstrate the use of senses (sight, hearing, smell, taste, touch, etc.) during interaction with environment to guide his/her motions.",
            items: [
              ["1.3.1","Paints and draws with purpose."],
              ["1.3.2","Differentiates among hard, soft, rough, and smooth texture."],
              ["1.3.3","Differentiates among sweet, salty, spicy, fruity, and sour."],
              ["1.3.4","Differentiates among different sounds (animals and objects)."],
              ["1.3.5","Observes the things carefully in surrounding."]
            ]},
          { id: "1.4", title: "1.4 Health, Nutrition, Personal Care, and Hygiene",
            standard: "The child should be able to eat a variety of nutritious foods.",
            items: [
              ["1.4.1","Tells about what he/she likes and what he is interested in eating."],
              ["1.4.2","Washes and dries hands at appropriate time (before meals, after toileting etc.)."],
              ["1.4.3","Brushes teeth and hair."]
            ]}
        ]},
      {
        id: "d2", title: "Domain 2: Social and Emotional Development",
        standard: "Standard 1: Child should be able to adapt feelings and emotions. Standard 2: The child should be able to interact positively with peers",
        subdomains: [
          { id: "2", title: "Indicators", items: [
            ["2.1","Behaves in an outgoing and friendly; overly enthusiastic way at times."],
            ["2.2","Enjoys role-playing and make-believe activities."],
            ["2.3","Enjoys doing new things."],
            ["2.4","Shows pride in accomplishments."],
            ["2.5","Enjoys playing with other children rather than himself alone."],
            ["2.6","Cooperates with other children."],
            ["2.7","Expresses likes and dislikes."],
            ["2.8","Plays local games."],
            ["2.9","Practices his/her own religion."],
            ["2.10","Recognizes that other religions exits in Pakistan as well."],
            ["2.11","Understands the importance of resources, water, food, electricity."]
          ]}
        ]},
      {
        id: "d3", title: "Domain 3: Cognitive Development",
        subdomains: [
          { id: "3.1", title: "3.1 Logical and Mathematical Reasoning",
            standard: "The child should be able to apply strategies to connect prior knowledge, experiential knowledge of a concept to meet the age-appropriate objectives using problem solving skills.",
            items: [
              ["3.1.1","Starts to understand time (morning, afternoon, evening, night)."],
              ["3.1.2","Remembers parts of a story/sequence of the story."],
              ["3.1.3","Understands idea of counting objects/people."],
              ["3.1.4","Names and identifies some written numerals."],
              ["3.1.5","Identifies and compares quantities (full, half, empty)."],
              ["3.1.6","Recognizes, counts, and writes numbers 0-20 and can separate objects/things etc."],
              ["3.1.7","Counts reliably ten everyday objects."],
              ["3.1.8","Recognizes shapes circle, square, triangle, rectangle & oval."],
              ["3.1.9","Demonstrates an understanding of big and small, tall and short, heavy and light."],
              ["3.1.10","Identifies and can name colours such as red, green, blue, yellow, orange and purple."],
              ["3.1.11","Understands the concept of addition through objects."]
            ]},
          { id: "3.2", title: "3.2 World Around Us (Science & Social Studies)",
            standard: "The child should be able to develop awareness of family and community relations, his/her social roles and responsibilities, and differentiate similarities and differences in people.",
            items: [
              ["3.2.1","Sorts and groups objects according to size, shape, and color."],
              ["3.2.2","Enquires about the world around them."],
              ["3.2.3","Identifies himself/herself as family and classroom members."],
              ["3.2.4","Talks about various family members."],
              ["3.2.5","Talks about farm and wild animals."],
              ["3.2.6","Talks about food, water, and clothes."],
              ["3.2.7","Groups plants according to their height, colour, shape of leaves."],
              ["3.2.8","Identifies various means of transportation."],
              ["3.2.9","Recognizes, appreciates and respects similarities and differences among people."],
              ["3.2.10","Mingles with children having diverse abilities."]
            ]},
          { id: "3.3", title: "3.3 Creativity",
            standard: "The child should be able to manifest creativity in daily activities.",
            items: [
              ["3.3.1","Draws a person with most of the body parts."],
              ["3.3.2","Likes to choose favorite colour."],
              ["3.3.3","Creates representations of real objects in artwork."],
              ["3.3.4","Differentiates the sounds producing objects."],
              ["3.3.5","Folds and unfolds papers in a variety of ways."],
              ["3.3.6","Cuts and pastes various materials."],
              ["3.3.7","Imitates various movements observed in nature."]
            ]}
        ]},
      {
        id: "d4", title: "Domain 4: Language and Literacy (Listening, Speaking, Reading, Writing)",
        subdomains: [
          { id: "4.1", title: "4.1 Listening, Speaking",
            standard: "The child should be able to attend, understand and respond to increasingly complex language.",
            items: [
              ["4.1.1","Knows some basic grammar rules, such as correctly using \u201che \u201cand \u201cshe\u201d."],
              ["4.1.2","Recognizes phonics in spoken language."],
              ["4.1.3","Tells stories."],
              ["4.1.4","Says the first and last name."],
              ["4.1.5","Sings a song or a poem from the memory."],
              ["4.1.6","Understands and follows instructions."]
            ]},
          { id: "4.2", title: "4.2 Reading",
            standard: "The child should be able to recognize and identify letters and make letter-sound connections.",
            items: [
              ["4.2.1","Recognizes and joins in with predictable words and phrases."],
              ["4.2.2","Identifies names and characters in a story."],
              ["4.2.3","Identifies and tells the names of things in the class."],
              ["4.2.4","Recognizes the capital letters and small letters and also recognizes sounds of letters."]
            ]},
          { id: "4.3", title: "4.3 Writing",
            standard: "The child should be able to learn writing skills and show knowledge of writing conventions; he/she demonstrates an understanding of writing as a means of communication.",
            items: [
              ["4.3.1","Knows that text carries meaning and is written from left to right (English)."],
              ["4.3.2","Knows that text carries meaning and is written from right to left (Urdu)."],
              ["4.3.3","Tries to write letters (Urdu / English)."],
              ["4.3.4","Draws and colours pictures to communicate meanings."]
            ]}
        ]},
      {
        id: "d5", title: "Domain 5: Approaches to Learning",
        standard: "Standard 1: The child should be able to manifest curiosity and interest, to experience and learn new things. Standard 2: The child should be able to take initiative in interactions and activities.",
        subdomains: [
          { id: "5", title: "Indicators", items: [
            ["5.1","Shows interest to new places."],
            ["5.2","Plays with new materials and combinations of materials."],
            ["5.3","Initiates games and activities with others (children and adults)."]
          ]}
        ]}
    ]
  },

  5: {
    ageLabel: "5-Year-Old Child",
    domains: [
      {
        id: "d1", title: "Domain 1: Physical Development",
        subdomains: [
          { id: "1.1", title: "1.1 Gross Motor Development",
            standard: "The child should be able to demonstrate coordination of large motor muscles with a purpose of movement.",
            items: [
              ["1.1.1","Stands on one foot for ten seconds or longer."],
              ["1.1.2","Hops; may be able to skip."],
              ["1.1.3","Does somersault."],
              ["1.1.4","Swings and climbs."],
              ["1.1.5","Bends knees when landing."]
            ]},
          { id: "1.2", title: "1.2 Fine Motor Development",
            standard: "The child should be able to use fingers and hands for different purposes.",
            items: [
              ["1.2.1","Uses a spoon."],
              ["1.2.2","Fixes puzzles of 3, 4 and 6 pieces."],
              ["1.2.3","Cuts in straight line or curved line."],
              ["1.2.4","Pegs the basket."]
            ]},
          { id: "1.3", title: "1.3 Sensorimotor Development",
            standard: "The child should be able to demonstrate the use of senses (sight, hearing, smell, taste, touch, etc.) during interaction with environment to guide his/her motions.",
            items: [
              ["1.3.1","Identifies the texture of unknown objects in a bag by touching."],
              ["1.3.2","Differentiates among different types of smells garlic, ginger, perfume, vinegar, talcum powder and soap."],
              ["1.3.3","Differentiate among temperatures (boiling hot, cold and warm)."],
              ["1.3.4","Describes in 2-3 sentences verbally about objects placed on the table."],
              ["1.3.5","Moves quickly to avoid obstacles."]
            ]},
          { id: "1.4", title: "1.4 Health, Nutrition, Personal Care, and Hygiene",
            standard: "The child should be able to eat a variety of nutritious foods.",
            items: [
              ["1.4.1","Helps serving meals."],
              ["1.4.2","Takes care of personal hygiene (cutting nails, keeping hair clean and tidy, taking bath, proper use of toilets)."],
              ["1.4.3","Uses a toilet independently."],
              ["1.4.4","Identifies people in community who care for health needs (doctors, nurses)."],
              ["1.4.5","differentiates between healthy and unhealthy foods."]
            ]}
        ]},
      {
        id: "d2", title: "Domain 2: Social and Emotional Development",
        standard: "Standard: 1 The child should be able to adapt feelings and emotions. Standard: 2 The child should be able to interact positively with peers",
        subdomains: [
          { id: "2", title: "Indicators", items: [
            ["2.1","Identifies familiar relation/adults with assistance."],
            ["2.2","Agrees with rules and follows clear instructions."],
            ["2.3","Expresses needs and feelings appropriately and is sensitive to the needs and feelings of others."],
            ["2.4","Perceives himself/herself in a positive way."],
            ["2.5","Uses play to explore, practices and understands social roles."],
            ["2.6","Appreciates love, care, friendship, tolerance, kindness, and respect for others."],
            ["2.7","Takes care of home, school and public property."],
            ["2.8","Recognizes historical and cultural places."],
            ["2.9","Knows about the national games, flag, flower, food, dresses, language."],
            ["2.10","Uses courtesy words as per situation e.g., thank you, please etc."],
            ["2.11","Accepts mistakes and uses appropriate courtesy words e.g., sorry etc."],
            ["2.12","Enjoys working in groups and teams."],
            ["2.13","Practices about his/her own religion and respects other religions and have tolerance for them."]
          ]}
        ]},
      {
        id: "d3", title: "Domain 3: Cognitive Development",
        subdomains: [
          { id: "3.1", title: "3.1 Logical and Mathematical Reasoning",
            standard: "The child should be able to apply strategies to connect prior knowledge, experiential knowledge of a concept to meet the age-appropriate objectives using problem solving skills.",
            items: [
              ["3.1.1","Counts 10 or more things and compares the groups formed."],
              ["3.1.2","Enjoys stories with riddles, guessing and suspense."],
              ["3.1.3","Counts, recognizes and writes 0 --- 50 numerals."],
              ["3.1.4","Adds and subtracts with sets of objects smaller than three."],
              ["3.1.5","Recognizes the basic growing patterns."],
              ["3.1.6","Identifies and compares quantities (full, half, empty)."],
              ["3.1.7","Recognizes and names 3-D shapes such as sphere, cube, cylinder and cone."],
              ["3.1.8","Describes position and order of objects using position words such as in front of, behind, up, down, under, inside, outside, between and next"],
              ["3.1.9","Uses vocabulary related to money."]
            ]},
          { id: "3.2", title: "3.2 World Around Us (Science & Social Studies)",
            standard: "The child should be able to develop awareness of family and community relations, their social roles, and responsibilities, and differentiate similarities and differences in people.",
            items: [
              ["3.2.1","Identifies and can name 12 colorus."],
              ["3.2.2","Arranges objects according to their size/length going from the smallest to the biggest, the biggest to the smallest, the shortest to the longest, the longest to the shortest."],
              ["3.2.3","Differentiates between living and non-living things."],
              ["3.2.4","Demonstrates awareness and appreciation for family and cultural stories."],
              ["3.2.5","Understands location of objects, areas at school and home."],
              ["3.2.6","Recognizes, appreciates and respects similarities and differences among people."],
              ["3.2.7","Mingles with children having diverse abilities."]
            ]},
          { id: "3.3", title: "3.3 Creativity",
            standard: "The child should be able to manifest creativity in daily activities.",
            items: [
              ["3.3.1","Enjoys role plays, dramas and music."],
              ["3.3.2","Participates in role plays with other children."],
              ["3.3.3","Creates objects of their own choice, using a variety of waste and indigenous materials selected from the immediate surroundings."],
              ["3.3.4","Creates own patterns and designs using different techniques for printing."],
              ["3.3.5","Performs a variety of roles and situations in front of the class with increasing confidence."]
            ]}
        ]},
      {
        id: "d4", title: "Domain 4: Language and Literacy (Listening, Speaking, Reading, Writing)",
        subdomains: [
          { id: "4.1", title: "4.1 Listening, Speaking",
            standard: "The child should be able to attend, understand and respond to increasingly complex language.",
            items: [
              ["4.1.1","Demonstrates an understanding of conversations by responding to questions."],
              ["4.1.2","Uses correct pronunciation."],
              ["4.1.3","Knows the sounds of vowels a, e, i, o, u and consonants."],
              ["4.1.4","Uses rhymes and relates it to spelling patterns (words building)."],
              ["4.1.5","Expresses ideas with clarity in phrases."],
              ["4.1.6","Demonstrates an understanding of non-verbal cues."]
            ]},
          { id: "4.2", title: "4.2 Reading",
            standard: "The child should be able to recognize and identify letters and make letter-sound connections.",
            items: [
              ["4.2.1","Demonstrates an understanding of several words in their home language."],
              ["4.2.2","Uses sounds and rhymes to relate this to spelling patterns."],
              ["4.2.3","Predicts what comes next in the story."],
              ["4.2.4","Tells a simple story by looking at the picture."],
              ["4.2.5","Understands sentences with two or more phrases or ideas."],
              ["4.2.6","Identifies rhyming words."]
            ]},
          { id: "4.3", title: "4.3 Writing",
            standard: "Children learn writing skills and show knowledge of writing conventions; they demonstrate an understanding of writing as a means of communication.",
            items: [
              ["4.3.1","Writes two and three letter words."],
              ["4.3.2","Writes simple sentences."]
            ]}
        ]},
      {
        id: "d5", title: "Domain 5: Approaches to Learning",
        standard: "Standard 1: The child should be able to manifest curiosity and interest, to experience and learn new things. Standard 2: The child should be able to take initiative in interactions and activities.",
        subdomains: [
          { id: "5", title: "Indicators", items: [
            ["5.1","Frequently asks the questions \u201cwhy\u201d and \u201cHow\u201d."],
            ["5.2","Plans an activity and puts it into practice."],
            ["5.3","Feels confident and good about himself/herself."],
            ["5.4","Works in collaboration."],
            ["5.5","Plays show and tell games."],
            ["5.6","Understands questions and answers actively."]
          ]}
        ]}
    ]
  }
};

// Flat helper: total indicator count per age (used for progress %)
function elds_totalIndicators(age) {
  const bucket = ELDS_CHECKLISTS[age];
  let n = 0;
  bucket.domains.forEach(d => d.subdomains.forEach(sd => n += sd.items.length));
  return n;
}
