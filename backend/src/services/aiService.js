import { z } from "zod";
import config from "../config/index.js";

const generateExerciseSchema = z.object({
  topic: z.string().optional(),
  level: z.enum(["beginner", "intermediate", "advanced"]),
  skill: z.enum(["reading", "listening", "writing", "grammar", "vocabulary"]),
  questionType: z.enum(["single-choice", "multiple-choice", "fill-blank", "short-answer"]),
  numberOfQuestions: z.number().int().min(3).max(10),
  lessonId: z.string().optional(),
});

const exerciseOutputSchema = z.object({
  title: z.string(),
  level: z.string(),
  skill: z.string(),
  questionType: z.string(),
  questions: z.array(
    z.object({
      questionText: z.string(),
      options: z.array(z.string()).optional(),
      correctAnswers: z.array(z.string()),
      explanation: z.string(),
      points: z.number().int().min(1).default(1),
    }),
  ),
});

function validateGenerateInput(data) {
  const result = generateExerciseSchema.safeParse(data);
  if (!result.success) {
    const err = new Error(result.error.errors.map((e) => e.message).join(", "));
    err.statusCode = 400;
    err.details = result.error.errors;
    throw err;
  }
  return result.data;
}

function validateOutput(raw) {
  try {
    const parsed = JSON.parse(raw);
    return exerciseOutputSchema.parse(parsed);
  } catch {
    const err = new Error("AI trả dữ liệu không đúng format JSON");
    err.statusCode = 502;
    throw err;
  }
}

async function generateExerciseWithAI(input) {
  if (!config.ai.apiKey) {
    return generateExerciseMock(input);
  }

  const systemPrompt = `You are an English exercise generator for an online learning platform.
Return ONLY valid JSON. Do not return markdown, explanations, or any other text.
Generate exercises matching the requested topic, level, skill, question type, and number of questions.
Each question must include questionText, options (array of strings, 4 options for choice types), correctAnswers (array with the correct answer), explanation, and points (default 1).
The content must be suitable for English learners and must not include unsafe or unrelated content.`;

  const userPrompt = buildUserPrompt(input);

  try {
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${config.ai.apiKey}`,
      },
      body: JSON.stringify({
        model: config.ai.model,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        temperature: 0.7,
        max_tokens: 2000,
      }),
    });

    if (!response.ok) {
      console.error("AI API error:", response.status, await response.text());
      return generateExerciseMock(input);
    }

    const data = await response.json();
    const raw = data.choices?.[0]?.message?.content;

    if (!raw) {
      return generateExerciseMock(input);
    }

    const normalized = validateOutput(raw);
    return normalized;
  } catch (error) {
    console.error("AI generation failed:", error.message);
    return generateExerciseMock(input);
  }
}

function buildUserPrompt(input) {
  let prompt = `Generate ${input.numberOfQuestions} ${input.questionType.replace("-", " ")} exercises `;

  if (input.topic) {
    prompt += `about "${input.topic}" `;
  }

  prompt += `for ${input.level} level learners focusing on ${input.skill} skill. `;
  prompt += `Each question is worth ${input.questionType === "multiple-choice" ? "2" : "1"} point(s). `;
  prompt += `Return JSON with this exact structure: `;
  prompt += `{ "title": "...", "level": "...", "skill": "...", "questionType": "...", "questions": [{ "questionText": "...", "options": ["...", "...", "...", "..."], "correctAnswers": ["..."], "explanation": "...", "points": 1 }] }`;

  return prompt;
}

function generateExerciseMock(input) {
  const mockQuestions = [];
  const mockTitles = {
    grammar: {
      beginner: "Basic Grammar Practice",
      intermediate: "Intermediate Grammar Structures",
      advanced: "Advanced Grammar Mastery",
    },
    vocabulary: {
      beginner: "Essential Vocabulary Building",
      intermediate: "Intermediate Vocabulary Expansion",
      advanced: "Advanced Vocabulary Mastery",
    },
    reading: {
      beginner: "Beginner Reading Comprehension",
      intermediate: "Intermediate Reading Skills",
      advanced: "Advanced Reading Analysis",
    },
    listening: {
      beginner: "Basic Listening Practice",
      intermediate: "Intermediate Listening Comprehension",
      advanced: "Advanced Listening Skills",
    },
    writing: {
      beginner: "Basic Writing Exercises",
      intermediate: "Intermediate Writing Practice",
      advanced: "Advanced Writing Techniques",
    },
  };

  const levelLabels = {
    beginner: "Beginner",
    intermediate: "Intermediate",
    advanced: "Advanced",
  };

  const mockContent = getMockContent(input.topic, input.skill, input.level, input.questionType);

  for (let i = 0; i < input.numberOfQuestions; i++) {
    if (input.questionType === "single-choice") {
      mockQuestions.push({
        questionText: `${i + 1}. ${mockContent.questions[i]?.text || `${input.topic || input.skill} - Question ${i + 1}`}`,
        options: mockContent.questions[i]?.options || ["Option A", "Option B", "Option C", "Option D"],
        correctAnswers: [mockContent.questions[i]?.correct || "Option A"],
        explanation: mockContent.questions[i]?.explanation || "This is the correct answer.",
        points: 1,
      });
    } else if (input.questionType === "multiple-choice") {
      mockQuestions.push({
        questionText: `${i + 1}. ${mockContent.questions[i]?.text || `${input.topic || input.skill} - Multiple Choice Question ${i + 1} (Select all that apply)`}`,
        options: mockContent.questions[i]?.options || ["A", "B", "C", "D"],
        correctAnswers: mockContent.questions[i]?.correctMultiple || ["A", "C"],
        explanation: mockContent.questions[i]?.explanation || "These are the correct answers.",
        points: 2,
      });
    } else if (input.questionType === "fill-blank") {
      mockQuestions.push({
        questionText: `${i + 1}. ${mockContent.questions[i]?.fillBlank || `Complete the sentence: They ___ (go) to school every day.`}`,
        correctAnswers: [mockContent.questions[i]?.fillAnswer || "go"],
        explanation: mockContent.questions[i]?.explanation || "The correct form of the verb is required.",
        points: 1,
      });
    } else {
      mockQuestions.push({
        questionText: `${i + 1}. ${mockContent.questions[i]?.shortAnswer || `Answer in one sentence: What did you do yesterday?`}`,
        correctAnswers: [mockContent.questions[i]?.shortAnswerCorrect || "I went to the park."],
        explanation: mockContent.questions[i]?.explanation || "A grammatically correct short answer is expected.",
        points: 1,
      });
    }
  }

  return {
    title: input.topic || mockTitles[input.skill]?.[input.level] || `${input.skill} Practice`,
    level: levelLabels[input.level],
    skill: input.skill.charAt(0).toUpperCase() + input.skill.slice(1),
    questionType: input.questionType,
    questions: mockQuestions,
  };
}

function getMockContent(topic, skill, level, questionType) {
  const grammarContent = {
    beginner: {
      questions: [
        { text: "Choose the correct form: She ___ to school every day.", options: ["go", "goes", "going", "went"], correct: "goes", explanation: "Third person singular requires 'goes'." },
        { text: "Select the correct sentence:", options: ["I am happy.", "I is happy.", "I are happy.", "I be happy."], correct: "I am happy.", explanation: "'I' takes 'am' as the verb to be." },
        { text: "Which is the correct question form?", options: ["You are nice?", "Are you nice?", "You are nice!", "Nice you are?"], correct: "Are you nice?", explanation: "Yes/No questions start with the verb." },
        { text: "Choose the correct plural:", options: ["Childs", "Childrens", "Children", "Child"], correct: "Children", explanation: "'Children' is the correct plural of 'child'." },
        { text: "Select the correct option: The cat is ___ the table.", options: ["in", "on", "at", "to"], correct: "on", explanation: "'On' indicates a surface above." },
        { text: "Which sentence is correct?", options: ["He have a car.", "He has a car.", "He having a car.", "He to have a car."], correct: "He has a car.", explanation: "'Has' is used with third person singular." },
        { text: "Choose the correct pronoun:", options: ["I", "me", "my", "mine"], correct: "I", explanation: "'I' is the subject pronoun." },
        { text: "Which is correct?", options: ["She don't like fish.", "She doesn't like fish.", "She not like fish.", "She no like fish."], correct: "She doesn't like fish.", explanation: "Third person singular uses doesn't." },
        { text: "Select the correct question word: ___ is your name?", options: ["What", "Where", "When", "Why"], correct: "What", explanation: "'What' is used to ask about names." },
        { text: "Choose the correct verb:", options: ["run", "runs", "runned", "running"], correct: "runs", explanation: "'Runs' is the third person singular form." },
      ],
    },
    intermediate: {
      questions: [
        { text: "Choose the correct tense: By the time I arrived, they ___ the meeting.", options: ["finished", "had finished", "have finished", "were finishing"], correct: "had finished", explanation: "Past perfect is used for action completed before another past action." },
        { text: "Select the correct option: If I ___ rich, I would travel the world.", options: ["am", "was", "were", "be"], correct: "were", explanation: "'Were' is used in the conditional for unreal situations." },
        { text: "Which sentence uses the passive correctly?", options: ["The cake baked by her.", "The cake was baked by her.", "The cake is bake by her.", "Baked the cake by her."], correct: "The cake was baked by her.", explanation: "Passive voice uses 'be + past participle'." },
        { text: "Choose the correct relative pronoun:", options: ["who", "whom", "which", "whose"], correct: "whom", explanation: "'Whom' is the object form, used after prepositions." },
        { text: "Select the correct article usage:", options: ["She is a honest person.", "She is an honest person.", "She is the honest person.", "She is honest person."], correct: "She is an honest person.", explanation: "'An' is used before vowel sounds." },
        { text: "Which option is grammatically correct?", options: ["I used to smoking.", "I used to smoke.", "I used smoke.", "I am used to smoke."], correct: "I used to smoke.", explanation: "'Used to + base verb' expresses past habits." },
        { text: "Choose the correct conjunction:", options: ["despite", "although", "because of", "however"], correct: "although", explanation: "'Although' introduces a contrast clause." },
        { text: "Select the correct modal verb:", options: ["He can to swim.", "He can swim.", "He can swims.", "He can swimming."], correct: "He can swim.", explanation: "Modal verbs are followed by base verb." },
        { text: "Which sentence is correct?", options: ["I look forward to meet you.", "I look forward to meeting you.", "I look forward meeting you.", "I look forward for meeting you."], correct: "I look forward to meeting you.", explanation: "'Look forward to' is followed by gerund." },
        { text: "Choose the correct phrasal verb:", options: ["I came across with my old friend.", "I came across my old friend.", "I came across to my old friend.", "I came my old friend across."], correct: "I came across my old friend.", explanation: "'Come across' is a transitive phrasal verb." },
      ],
    },
    advanced: {
      questions: [
        { text: "Choose the correct subjunctive:", options: ["It is essential that he is present.", "It is essential that he be present.", "It is essential that he to be present.", "It is essential that he being present."], correct: "It is essential that he be present.", explanation: "The subjunctive uses base form 'be' after certain expressions." },
        { text: "Select the correct inversion:", options: ["Only after the class ended I realized my mistake.", "Only after the class ended did I realize my mistake.", "Only after the class ended I did realize.", "Only after the class ended realized I."], correct: "Only after the class ended did I realize my mistake.", explanation: "Inversion occurs after 'only' with the auxiliary." },
        { text: "Which sentence uses cleft construction correctly?", options: ["It was yesterday that I saw her.", "It was yesterday I saw her.", "It was yesterday when I saw her.", "Yesterday was when I saw her."], correct: "It was yesterday that I saw her.", explanation: "Cleft sentences use 'that' to emphasize the time." },
        { text: "Choose the correct reported speech:", options: ["He said that he will come.", "He said that he would come.", "He said that he comes.", "He said that he came."], correct: "He said that he would come.", explanation: "Would is the past form of will in reported speech." },
        { text: "Select the correct participial phrase:", options: ["The work completed, we went home.", "The work completing, we went home.", "Completing the work, we went home.", "Having complete the work, we went home."], correct: "The work completed, we went home.", explanation: "A participial phrase can start a clause when the subject is implied." },
        { text: "Which option is correct?", options: ["Had I known, I would help.", "If I had known, I would help.", "If I knew, I would have helped.", "Had I known, I would have helped."], correct: "Had I known, I would have helped.", explanation: "Inversion replaces 'if' in third conditional." },
        { text: "Choose the correct article usage:", options: ["The information is useful.", "A information is useful.", "An information is useful.", "Some informations are useful."], explanation: "'Information' is uncountable and takes 'the'." },
        { text: "Which sentence has the correct use of 'get'?", options: ["I got married with John.", "I got married to John.", "I got married John.", "I got married by John."], correct: "I got married to John.", explanation: "'Get married to' is the correct collocation." },
        { text: "Select the correct structure:", options: ["No sooner had I arrived than did he leave.", "No sooner had I arrived than he left.", "No sooner I had arrived than he left.", "No sooner did I arrive than he had left."], correct: "No sooner had I arrived than he left.", explanation: "'No sooner' triggers inversion with the auxiliary." },
        { text: "Choose the correct condition:", options: ["Were it not for rain, we go.", "Were it not for rain, we would go.", "If it weren't for rain, we go.", "Unless it rains, we would go."], correct: "Were it not for rain, we would go.", explanation: "'Were it not for' expresses unreal condition." },
      ],
    },
  };

  const vocabContent = {
    beginner: {
      questions: [
        { text: "What does 'happy' mean?", options: ["sad", "joyful", "angry", "tired"], correct: "joyful", explanation: "'Happy' means feeling joy or pleasure." },
        { text: "Choose the synonym of 'big':", options: ["small", "large", "thin", "short"], correct: "large", explanation: "'Big' and 'large' are synonyms." },
        { text: "What is the opposite of 'hot'?", options: ["warm", "cold", "cool", "mild"], correct: "cold", explanation: "'Cold' is the opposite of 'hot'." },
        { text: "Which word means 'a place where you live'?", options: ["school", "office", "home", "park"], correct: "home", explanation: "'Home' refers to one's living place." },
        { text: "What does 'eat' mean?", options: ["drink", "consume food", "sleep", "walk"], correct: "consume food", explanation: "'Eat' means to consume food." },
        { text: "Choose the correct word: 'The ___ is shining.'", options: ["moon", "sun", "star", "cloud"], correct: "sun", explanation: "The sun shines brightly." },
        { text: "What is a synonym for 'fast'?", options: ["slow", "quick", "lazy", "old"], correct: "quick", explanation: "'Fast' and 'quick' are synonyms." },
        { text: "Which is a vehicle?", options: ["book", "car", "table", "chair"], correct: "car", explanation: "'Car' is a type of vehicle." },
        { text: "What does 'beautiful' mean?", options: ["ugly", "pretty", "old", "new"], correct: "pretty", explanation: "'Beautiful' means pleasing to look at." },
        { text: "Choose the animal:", options: ["desk", "tree", "dog", "book"], correct: "dog", explanation: "'Dog' is an animal." },
      ],
    },
    intermediate: {
      questions: [
        { text: "What does 'substitute' mean?", options: ["to replace", "to remove", "to keep", "to study"], correct: "to replace", explanation: "'Substitute' means to put in place of another." },
        { text: "Choose the correct word: 'The company ___ a new policy.'", options: ["implemented", "implements", "implementing", "implementation"], correct: "implemented", explanation: "'Implement' means to put into action." },
        { text: "What is a synonym for 'significant'?", options: ["trivial", "important", "unknown", "rare"], correct: "important", explanation: "'Significant' means having importance." },
        { text: "Which word means 'to make something clearer'?", options: ["confuse", "clarify", "hide", "delay"], correct: "clarify", explanation: "'Clarify' means to make clearer." },
        { text: "What does 'gradually' mean?", options: ["suddenly", "slowly over time", "never", "always"], correct: "slowly over time", explanation: "'Gradually' means happening slowly." },
        { text: "Choose the opposite of 'flexible':", options: ["adaptable", "rigid", "soft", "open"], correct: "rigid", explanation: "'Rigid' is the opposite of flexible." },
        { text: "What is the meaning of 'acquire'?", options: ["to lose", "to gain", "to forget", "to ignore"], correct: "to gain", explanation: "'Acquire' means to obtain or gain." },
        { text: "Which word fits: 'The project requires ___ planning.'", options: ["careful", "carefully", "carelessness", "care"], correct: "careful", explanation: "'Careful' is an adjective modifying 'planning'." },
        { text: "What does 'sustain' mean?", options: ["to destroy", "to maintain", "to abandon", "to forget"], correct: "to maintain", explanation: "'Sustain' means to support or maintain." },
        { text: "Choose the synonym of 'enhance':", options: ["reduce", "improve", "decrease", "worsen"], correct: "improve", explanation: "'Enhance' means to improve or augment." },
      ],
    },
    advanced: {
      questions: [
        { text: "What does 'ubiquitous' mean?", options: ["rare", "omnipresent", "unique", "specific"], correct: "omnipresent", explanation: "'Ubiquitous' means present everywhere." },
        { text: "Choose the correct word: 'The evidence was ___ to the case.'", options: ["irrelevant", "germane", "superficial", "peripheral"], correct: "germane", explanation: "'Germane' means relevant to the subject." },
        { text: "What is the meaning of 'pragmatic'?", options: ["idealistic", "practical", "theoretical", "emotional"], correct: "practical", explanation: "'Pragmatic' means dealing with things sensibly." },
        { text: "Which word means 'to officially cancel'?", options: ["approve", "annul", "enact", "uphold"], correct: "annul", explanation: "'Annul' means to declare invalid." },
        { text: "What does 'ambivalent' mean?", options: ["certain", "having mixed feelings", "indifferent", "passionate"], correct: "having mixed feelings", explanation: "'Ambivalent' means having conflicting feelings." },
        { text: "Choose the synonym of 'meticulous':", options: ["careless", "thorough", "quick", "lazy"], correct: "thorough", explanation: "'Meticulous' means very careful and precise." },
        { text: "What is the meaning of 'ephemeral'?", options: ["permanent", "lasting a very short time", "important", "complex"], correct: "lasting a very short time", explanation: "'Ephemeral' means short-lived." },
        { text: "Which word fits: 'The ___ of the situation was concerning.'", options: ["gravity", "levity", "frivolity", "transience"], correct: "gravity", explanation: "'Gravity' means seriousness." },
        { text: "What does 'exacerbate' mean?", options: ["to improve", "to worsen", "to ignore", "to resolve"], correct: "to worsen", explanation: "'Exacerbate' means to make worse." },
        { text: "Choose the correct meaning of 'laconic':", options: ["verbose", "using few words", "angry", "confused"], correct: "using few words", explanation: "'Laconic' means using very few words." },
      ],
    },
  };

  const readingContent = {
    beginner: [
      { text: "What is the main topic of a text about 'My Family'?", options: ["animals", "family members", "food", "sports"], correct: "family members" },
      { text: "Where would you find a text about 'Directions'?", options: ["novel", "textbook", "map", "magazine"], correct: "map" },
      { text: "What does a text titled 'What I Do at School' describe?", options: ["work activities", "cooking", "dancing", "painting"], correct: "work activities" },
    ],
    intermediate: [
      { text: "What does 'inference' mean in reading?", options: ["reading aloud", "drawing conclusions", "spelling words", "memorizing"], correct: "drawing conclusions" },
      { text: "What is the author's purpose in an argumentative text?", options: ["to entertain", "to persuade", "to describe", "to narrate"], correct: "to persuade" },
    ],
    advanced: [
      { text: "What does 'rhetorical device' refer to?", options: ["writing tools", "speaking techniques", "listening skills", "grammar rules"], correct: "speaking techniques" },
      { text: "What is 'discourse analysis'?", options: ["word spelling", "text structure study", "pronunciation", "vocabulary building"], correct: "text structure study" },
    ],
  };

  const contentMap = {
    grammar: grammarContent,
    vocabulary: vocabContent,
    reading: {
      beginner: readingContent.beginner,
      intermediate: readingContent.intermediate,
      advanced: readingContent.advanced,
    },
    listening: vocabContent,
    writing: vocabContent,
  };

  const levelData = contentMap[skill]?.[level] || vocabContent[level];
  return { questions: levelData || vocabContent.beginner };
}

export {
  validateGenerateInput,
  validateOutput,
  generateExerciseWithAI,
  generateExerciseMock,
};
