
"use strict";

/* ============================================
   ANVESHYA AI - EDUCATION DATABASE
   Academic Session: 2026-27
   Curriculum: CBSE / NCERT aligned
============================================ */

window.ANVESHYA_DATA = {

  metadata: {
    name: "ANVESHYA AI Learning Database",
    version: "1.0.0",
    academicSession: "2026-27",
    curriculum: "CBSE / NCERT",
    lastReviewed: "2026-12-22",

    sources: [
      {
        name: "NCERT Official Textbooks",
        url: "https://ncert.nic.in/textbook.php"
      },
      {
        name: "CBSE Curriculum 2026-27",
        url: "https://cbseacademic.nic.in/curriculum_2027.html"
      },
      {
        name: "NCERT Grade 9 Syllabus",
        url: "https://ncert.nic.in/"
      }
    ]
  },

  /* ========================================
     CLASS DATABASE
  ======================================== */

  classes: {

    "1": {
      name: "Class 1",
      stage: "Foundational",
      curriculumStatus: "New NCERT textbooks",
      subjects: [
        "Hindi",
        "English",
        "Mathematics",
        "Urdu"
      ]
    },

    "2": {
      name: "Class 2",
      stage: "Foundational",
      curriculumStatus: "New NCERT textbooks",
      subjects: [
        "Hindi",
        "English",
        "Mathematics",
        "Urdu"
      ]
    },

    "3": {
      name: "Class 3",
      stage: "Preparatory",
      curriculumStatus: "New NCERT textbooks",
      subjects: [
        "Hindi",
        "English",
        "Mathematics",
        "Environmental Studies",
        "Urdu"
      ]
    },

    "4": {
      name: "Class 4",
      stage: "Preparatory",
      curriculumStatus: "New NCERT textbooks",
      subjects: [
        "Hindi",
        "English",
        "Mathematics",
        "Environmental Studies",
        "Urdu"
      ]
    },

    "5": {
      name: "Class 5",
      stage: "Preparatory",
      curriculumStatus: "New NCERT textbooks",
      subjects: [
        "Hindi",
        "English",
        "Mathematics",
        "Environmental Studies",
        "Urdu"
      ]
    },

    "6": {
      name: "Class 6",
      stage: "Middle",
      curriculumStatus: "New NCERT textbooks",
      subjects: [
        "Hindi",
        "English",
        "Mathematics",
        "Science",
        "Social Science",
        "Sanskrit",
        "Urdu",
        "Vocational Education",
        "Art Education",
        "Physical Education",
        "Computational Thinking and AI"
      ]
    },

    "7": {
      name: "Class 7",
      stage: "Middle",
      curriculumStatus: "New NCERT textbooks",
      subjects: [
        "Hindi",
        "English",
        "Mathematics",
        "Science",
        "Social Science",
        "Sanskrit",
        "Urdu",
        "Vocational Education",
        "Art Education",
        "Physical Education"
      ]
    },

    "8": {
      name: "Class 8",
      stage: "Middle",
      curriculumStatus: "New NCERT textbooks",
      subjects: [
        "Hindi",
        "English",
        "Mathematics",
        "Science",
        "Social Science",
        "Sanskrit",
        "Urdu",
        "Vocational Education",
        "Art Education",
        "Physical Education"
      ]
    },

    "9": {
      name: "Class 9",
      stage: "Secondary",
      curriculumStatus: "2026-27 new curriculum",
      subjects: [
        "Languages",
        "Mathematics",
        "Science",
        "Social Science",
        "Computational Thinking and AI",
        "Vocational Education",
        "Art Education",
        "Physical Education and Well-being",
        "Individuals in Society"
      ]
    },

    "10": {
      name: "Class 10",
      stage: "Secondary",
      curriculumStatus: "Existing textbooks continue in 2026-27",
      subjects: [
        "English",
        "Hindi",
        "Mathematics",
        "Science",
        "Social Science",
        "Computer Applications",
        "Information Technology",
        "Home Science",
        "Sanskrit",
        "Physical Education"
      ]
    },

    "11": {
      name: "Class 11",
      stage: "Senior Secondary",
      curriculumStatus: "Existing textbooks continue in 2026-27",
      streams: {

        "Science": [
          "Physics",
          "Chemistry",
          "Mathematics",
          "Biology",
          "Computer Science",
          "Informatics Practices",
          "English"
        ],

        "Commerce": [
          "Accountancy",
          "Business Studies",
          "Economics",
          "Mathematics",
          "Applied Mathematics",
          "Informatics Practices",
          "English"
        ],

        "Humanities": [
          "History",
          "Political Science",
          "Geography",
          "Psychology",
          "Sociology",
          "Economics",
          "English"
        ]

      },

      note: "Subject combinations depend on the school and CBSE scheme of studies."
    }

  },

  /* ========================================
     CURRICULUM INFORMATION
  ======================================== */

  curriculumNotes: [

    {
      classRange: "1-2",
      description:
        "Foundational learning through language, mathematics, activities and experiential learning."
    },

    {
      classRange: "3-5",
      description:
        "Preparatory stage with language, mathematics, environmental understanding and experiential activities."
    },

    {
      classRange: "6-8",
      description:
        "Middle stage with subject-based learning, vocational exposure and interdisciplinary education."
    },

    {
      classRange: "9",
      description:
        "New secondary curriculum aligned with NCF-SE 2023 for academic session 2026-27."
    },

    {
      classRange: "10-11",
      description:
        "Existing textbooks continue during 2026-27 as per NCERT transition advisory."
    }

  ],

  /* ========================================
     LEARNING RESOURCE CATEGORIES
  ======================================== */

  resourceTypes: [

    {
      id: "lesson",
      name: "Interactive Lessons",
      description: "Structured concept explanations"
    },

    {
      id: "notes",
      name: "Study Notes",
      description: "Topic-wise revision material"
    },

    {
      id: "quiz",
      name: "Practice Questions",
      description: "Knowledge testing and evaluation"
    },

    {
      id: "flashcards",
      name: "Flashcards",
      description: "Active recall and revision"
    },

    {
      id: "experiment",
      name: "Virtual Experiments",
      description: "Interactive concept exploration"
    },

    {
      id: "project",
      name: "Project Activities",
      description: "Hands-on learning projects"
    }

  ],

  /* ========================================
     LEARNING CONTENT
     Initial verified-topic framework
  ======================================== */

  starterLessons: [

    {
      id: "science-001",
      class: 6,
      subject: "Science",
      title: "Introduction to Science",
      category: "Foundation",
      difficulty: "Beginner",
      objectives: [
        "Understand scientific observation",
        "Identify questions that can be investigated",
        "Understand evidence-based explanations"
      ],
      topics: [
        "Observation",
        "Scientific questions",
        "Evidence",
        "Experiments"
      ],
      estimatedMinutes: 20,
      verifiedChapter: false
    },

    {
      id: "math-001",
      class: 6,
      subject: "Mathematics",
      title: "Numbers and Number Sense",
      category: "Foundation",
      difficulty: "Beginner",
      objectives: [
        "Understand numbers and their representation",
        "Develop logical thinking",
        "Practise numerical operations"
      ],
      topics: [
        "Number patterns",
        "Place value",
        "Number comparison",
        "Numerical reasoning"
      ],
      estimatedMinutes: 25,
      verifiedChapter: false
    },

    {
      id: "physics-001",
      class: 11,
      subject: "Physics",
      title: "Introduction to Physics",
      category: "Foundation",
      difficulty: "Intermediate",
      objectives: [
        "Understand the scope of physics",
        "Explore physical quantities",
        "Understand the role of measurement"
      ],
      topics: [
        "Physical quantities",
        "Measurement",
        "Units",
        "Scientific reasoning"
      ],
      estimatedMinutes: 30,
      verifiedChapter: false
    },

    {
      id: "chemistry-001",
      class: 11,
      subject: "Chemistry",
      title: "Introduction to Chemistry",
      category: "Foundation",
      difficulty: "Intermediate",
      objectives: [
        "Understand the scope of chemistry",
        "Explore matter and its properties",
        "Develop scientific reasoning"
      ],
      topics: [
        "Matter",
        "Chemical substances",
        "Properties",
        "Scientific observations"
      ],
      estimatedMinutes: 30,
      verifiedChapter: false
    },

    {
      id: "biology-001",
      class: 11,
      subject: "Biology",
      title: "Introduction to Biology",
      category: "Foundation",
      difficulty: "Intermediate",
      objectives: [
        "Understand living organisms",
        "Explore biological diversity",
        "Understand biological organisation"
      ],
      topics: [
        "Living organisms",
        "Biodiversity",
        "Classification",
        "Biological organisation"
      ],
      estimatedMinutes: 30,
      verifiedChapter: false
    }

  ],

  /* ========================================
     SAMPLE PRACTICE QUESTION BANK
  ======================================== */

  questions: [

    {
      id: "q001",
      class: 6,
      subject: "Science",
      topic: "Scientific Observation",
      question: "What is scientific observation?",
      options: [
        "Guessing without evidence",
        "Carefully collecting information",
        "Memorising random facts",
        "Ignoring results"
      ],
      correctAnswer: 1,
      explanation:
        "Scientific observation involves carefully collecting information using senses or suitable instruments.",
      difficulty: "Easy"
    },

    {
      id: "q002",
      class: 6,
      subject: "Mathematics",
      topic: "Number Sense",
      question: "What is the place value of 5 in 352?",
      options: [
        "5",
        "50",
        "500",
        "2"
      ],
      correctAnswer: 1,
      explanation:
        "The digit 5 is in the tens place, so its place value is 50.",
      difficulty: "Easy"
    },

    {
      id: "q003",
      class: 11,
      subject: "Physics",
      topic: "Measurement",
      question: "What is the SI unit of length?",
      options: [
        "Kilogram",
        "Second",
        "Metre",
        "Kelvin"
      ],
      correctAnswer: 2,
      explanation:
        "The metre is the SI base unit of length.",
      difficulty: "Easy"
    }

  ],

  /* ========================================
     CONTENT VALIDATION
  ======================================== */

  getClass(classNumber) {
    return this.classes[String(classNumber)] || null;
  },

  getSubjects(classNumber) {
    const item = this.getClass(classNumber);

    if (!item) return [];

    if (item.streams) {
      return item.streams;
    }

    return item.subjects || [];
  },

  getLessons(classNumber, subject) {
    return this.starterLessons.filter(lesson => {
      return (
        lesson.class === Number(classNumber) &&
        (!subject || lesson.subject === subject)
      );
    });
  },

  getQuestions(classNumber, subject) {
    return this.questions.filter(question => {
      return (
        question.class === Number(classNumber) &&
        (!subject || question.subject === subject)
      );
    });
  },

  getAllClasses() {
    return Object.keys(this.classes).map(key => ({
      id: key,
      ...this.classes[key]
    }));
  }

};

console.log(
  "ANVESHYA AI Educational Database Loaded",
  window.ANVESHYA_DATA.metadata
);
