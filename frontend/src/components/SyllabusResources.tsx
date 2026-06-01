import React, { useState } from 'react';
import { 
  Book, Video, FileText, ExternalLink, Download, Award, Terminal, Database, 
  Compass, Search, ChevronRight, GraduationCap, Briefcase, 
  Map, Info, HelpCircle
} from 'lucide-react';

interface ResourceItem {
  title: string;
  authorOrProvider: string;
  description: string;
  url: string;
  isLocal?: boolean;
  localPath?: string;
  tags?: string[];
}

interface SubjectResources {
  id: string;
  name: string;
  icon: React.ReactNode;
  cheatsheet?: {
    title: string;
    url: string;
    localPath: string;
  };
  books: ResourceItem[];
  courses: ResourceItem[];
  notes: ResourceItem[];
  practice: ResourceItem[];
}

export const SyllabusResources: React.FC = () => {
  const [activeSubject, setActiveSubject] = useState<string>('pyqs');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isRoadmapOpen, setIsRoadmapOpen] = useState<boolean>(false);

  // Syllabus Resources Map
  const resourcesData: Record<string, SubjectResources> = {
    'prob_stats': {
      id: 'prob_stats',
      name: 'Probability & Statistics',
      icon: <Compass className="text-brandGreen" size={16} />,
      cheatsheet: {
        title: 'Blitzstein Probability Cheatsheet (Harvard)',
        url: 'http://www.wzchen.com/probability-cheatsheet',
        localPath: '/Data/Probability-Statistics/probability_cheatsheet.pdf'
      },
      books: [
        {
          title: 'Introduction to Probability',
          authorOrProvider: 'Joe Blitzstein & Jessica Hwang (Harvard Stat 110)',
          description: 'A comprehensive, intuitive textbook covering probability axioms, conditional expectations, and distributions. Perfect alignment with GATE.',
          url: 'https://ia803404.us.archive.org/6/items/introduction-to-probability-joseph-k.-blitzstein-jessica-hwang/Introduction%20to%20Probability-Joseph%20K.%20Blitzstein%2C%20Jessica%20Hwang.pdf',
          tags: ['Harvard Recommended', 'Core Prep']
        },
        {
          title: 'A First Course in Probability',
          authorOrProvider: 'Sheldon Ross',
          description: 'Standard textbook containing rigorous mathematical explanations of permutations/combinations, probability bounds, and distribution derivations.',
          url: '/Topic_Resources/Books/A-First-Course-in-Probability.pdf',
          isLocal: true,
          localPath: '/Topic_Resources/Books/A-First-Course-in-Probability.pdf',
          tags: ['Local Download', 'Graduate Level']
        },
        {
          title: 'All of Statistics: A Concise Course in Statistical Inference',
          authorOrProvider: 'Larry Wasserman (CMU)',
          description: 'Focuses heavily on statistical inference, parameter estimation, confidence intervals, hypothesis testing, and regression analysis.',
          url: 'https://egrcc.github.io/docs/math/all-of-statistics.pdf',
          tags: ['CMU Core', 'Statistics Focus']
        },
        {
          title: 'Introduction to Probability, Statistics, and Random Processes',
          authorOrProvider: 'H. Pishro-Nik',
          description: 'An open-access peer-reviewed textbook intended for engineering students. Features clear definitions and extensive worked-out examples.',
          url: 'https://probabilitycourse.com/',
          tags: ['Open Access', 'Solved Examples']
        }
      ],
      courses: [
        {
          title: 'Probability for Computer Science',
          authorOrProvider: 'Prof. Nitin Saxena (IIT Kanpur - NPTEL)',
          description: 'An excellent crash course introducing probability formally with applications in computer science, graph networks, and algorithms. Highly recommended assignments.',
          url: 'https://nptel.ac.in/courses/106104233',
          tags: ['NPTEL', 'IIT Kanpur']
        },
        {
          title: 'Harvard Stat 110: Probability Lectures',
          authorOrProvider: 'Prof. Joe Blitzstein (Harvard University)',
          description: 'One of the best probability courses in the world. Taught with deep conceptual insights, real-world examples, and excellent practice problems.',
          url: 'https://www.youtube.com/playlist?list=PL2SOU6wwxB0uwwH80KTQ6ht66KWxbzTIo',
          tags: ['Harvard OCW', 'Video Lectures']
        },
        {
          title: 'MIT RES.6-012 Introduction to Probability',
          authorOrProvider: 'John Tsitsiklis & Patrick Jaillet (MIT)',
          description: 'Covers the mathematical framework of probability theory, random processes, and statistical inference.',
          url: 'https://www.youtube.com/playlist?list=PLUl4u3cNGP60hI9ATjSFgLZpbNJ7myAg6',
          tags: ['MIT OCW', 'Video Lectures']
        },
        {
          title: 'Probability Foundation for Electrical Engineers',
          authorOrProvider: 'Dr. Krishna Jagannathan (IIT Madras - NPTEL)',
          description: 'Rigorous foundation of probability spaces, continuous variables, and limit theorems.',
          url: 'https://www.youtube.com/playlist?list=PLbMVogVj5nJQqGHrpAloTec_lOKsG-foc',
          tags: ['NPTEL', 'IIT Madras']
        }
      ],
      notes: [
        {
          title: 'Probability Review & ML Pre-requisites',
          authorOrProvider: 'Prof. Parag Singla (IIT Delhi - COL774)',
          description: 'Quick review guide covering different types of probability distributions, expectations, and prerequisites for machine learning.',
          url: '/Topic_Resources/PDFs/prob.pdf',
          isLocal: true,
          localPath: '/Topic_Resources/PDFs/prob.pdf',
          tags: ['Local PDF', 'IIT Delhi']
        },
        {
          title: 'Multivariate Gaussians Review',
          authorOrProvider: 'Prof. Parag Singla (IIT Delhi - COL774)',
          description: 'In-depth notes on Multivariate Normal distributions, covariance matrix structures, contours, and transformations.',
          url: '/Topic_Resources/PDFs/gaussians.pdf',
          isLocal: true,
          localPath: '/Topic_Resources/PDFs/gaussians.pdf',
          tags: ['Local PDF', 'IIT Delhi']
        }
      ],
      practice: [
        {
          title: 'Probability and Statistics Practice Problems (GFG)',
          authorOrProvider: 'GeeksforGeeks',
          description: 'A comprehensive collection of practice questions ranging from basic probability rules to hypothesis testing tests (z-test, t-test).',
          url: 'https://www.geeksforgeeks.org/probability-gq/',
          tags: ['Solved MCQs', 'Practice']
        },
        {
          title: 'Assignment Questions from NPTEL Course (MCQs)',
          authorOrProvider: 'IIT Kanpur',
          description: 'Access highly aligned practice assignments directly on the NPTEL archive.',
          url: 'https://nptel.ac.in/courses/106104233',
          tags: ['NPTEL Assignments', 'Exam Level']
        }
      ]
    },
    'linear_algebra': {
      id: 'linear_algebra',
      name: 'Linear Algebra',
      icon: <Compass className="text-brandPrimary" size={16} />,
      cheatsheet: {
        title: 'Linear Algebra & Calculus Refresher',
        url: '#',
        localPath: '/Data/Linear-Algebra/refresher-algebra-calculus.pdf'
      },
      books: [
        {
          title: 'Introduction to Linear Algebra (6th Edition)',
          authorOrProvider: 'Prof. Gilbert Strang (MIT)',
          description: 'The definitive textbook for linear algebra, covering vector spaces, projections, SVD, Symmetrical Matrices, and eigenvalues.',
          url: 'https://math.mit.edu/~gs/linearalgebra/ila6/indexila6.html',
          tags: ['Gilbert Strang', 'MIT Recommended']
        },
        {
          title: 'Linear Algebra Done Right (2nd Edition)',
          authorOrProvider: 'Sheldon Axler',
          description: 'A clean, coordinate-free approach focusing on linear transformations, operators, and inner-product spaces.',
          url: 'https://www.cin.ufpe.br/~jrsl/Books/Linear%20Algebra%20Done%20Right%20-%20Sheldon%20Axler.pdf',
          tags: ['Textbook PDF', 'Theoretical']
        }
      ],
      courses: [
        {
          title: 'Essence of Linear Algebra by 3Blue1Brown',
          authorOrProvider: 'Grant Sanderson',
          description: 'A legendary visual playlist providing geometric intuition behind matrix transformations, determinants, change of basis, and eigenvalues.',
          url: 'https://youtube.com/playlist?list=PL0-GT3co4r2y2YErbmuJw2L5tW4Ew2O5B&si=KFO9uFXnQnFCvevR',
          tags: ['Visual Learning', 'Highly Recommended']
        },
        {
          title: 'MIT 18.06: Linear Algebra Lectures',
          authorOrProvider: 'Prof. Gilbert Strang (MIT OCW)',
          description: 'The world-famous course lectures by Gilbert Strang. Incredibly clear explanations of null spaces, SVD, and projections.',
          url: 'https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/video_galleries/video-lectures/',
          tags: ['MIT OCW', 'Video Lectures']
        }
      ],
      notes: [
        {
          title: 'Gilbert Strang Zoom Lecture Notes',
          authorOrProvider: 'MIT OCW',
          description: 'Handwritten and typed summary notes covering the core concepts of the MIT 18.06 Linear Algebra course.',
          url: 'https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/4d876a9159e32543eb0d73b4d4382f4c_MIT18_06S10ZoomNotes.pdf',
          tags: ['Lecture Notes', 'Quick Summary']
        },
        {
          title: 'Linear Algebra Review for Machine Learning',
          authorOrProvider: 'Prof. Parag Singla (IIT Delhi - COL774)',
          description: 'Mathematical summary of spaces, rank, positive definiteness, projections, and matrix derivatives as required for ML.',
          url: 'https://www.cse.iitd.ac.in/~parags/teaching/2022/col774/review/linalg.pdf',
          tags: ['IIT Delhi Notes', 'ML Context']
        }
      ],
      practice: [
        {
          title: 'Previous Years GATE Linear Algebra Problems',
          authorOrProvider: 'GeeksforGeeks',
          description: 'Topic-wise collection of previous GATE math questions with detailed step-by-step solutions.',
          url: 'https://www.geeksforgeeks.org/linear-algebra-gq/',
          tags: ['Solved PYQs', 'Math Section']
        },
        {
          title: 'Linear Algebra Questions on Gate Overflow',
          authorOrProvider: 'Gate Overflow Community',
          description: 'A goldmine of challenging questions, discussions, and alternative proofs curated by top rankers.',
          url: 'https://gateoverflow.in/tag-search-page?q=linear-algebra+',
          tags: ['Community Forums', 'Challenging Questions']
        }
      ]
    },
    'calculus_opt': {
      id: 'calculus_opt',
      name: 'Calculus & Optimization',
      icon: <Compass className="text-brandAccent" size={16} />,
      cheatsheet: {
        title: 'Calculus Cheat Sheet (All Limits & Derivatives)',
        url: '#',
        localPath: '/Data/Calculus-and-Optimization/calculus_cheat_sheet_all.pdf'
      },
      books: [
        {
          title: 'Calculus Online Textbook',
          authorOrProvider: 'Prof. Gilbert Strang (MIT)',
          description: 'Detailed, open-access textbook covering single variable calculus, optimization, limits, Taylor series, and integrations.',
          url: 'https://ocw.mit.edu/ans7870/resources/Strang/Edited/Calculus/Calculus.pdf',
          tags: ['MIT Textbook', 'Open Access']
        },
        {
          title: 'Convex Optimization',
          authorOrProvider: 'Stephen Boyd & Lieven Vandenberghe (Stanford)',
          description: 'The absolute authority on optimization, discussing convex sets, functions, optimization problems, duality, and numerical methods.',
          url: 'https://web.stanford.edu/~boyd/cvxbook/',
          tags: ['Stanford Core', 'Advanced Optimization']
        }
      ],
      courses: [
        {
          title: 'Single Variable Optimization for Data Science',
          authorOrProvider: 'IIT Madras (NPTEL)',
          description: 'Foundational course detailing local/global minima, Taylor approximations, gradient checks, and optimization formulations in data science.',
          url: 'https://www.youtube.com/watch?v=LpamajnMpZY&ab_channel=NPTEL-NOCIITM',
          tags: ['NPTEL', 'IIT Madras']
        },
        {
          title: 'Optimization for Machine Learning (Theory & Implementation)',
          authorOrProvider: 'NPTEL (Hindi)',
          description: 'Playlist exploring the math and code behind gradient descent variants, Newton\'s method, and convex programming constraints.',
          url: 'https://www.youtube.com/playlist?list=PLyqSpQzTE6M-pmLzCoMu_ANU6atEFyyJl',
          tags: ['NPTEL Lectures', 'Hindi Language']
        }
      ],
      notes: [
        {
          title: 'Harvard Calculus Course Notes (Math 1A)',
          authorOrProvider: 'Harvard University',
          description: 'Concise lecture handouts and cheatsheets suggested by top educators as fully sufficient for the GATE Calculus syllabus.',
          url: 'https://people.math.harvard.edu/~knill/teaching/math1a_2012/handouts.html',
          tags: ['Harvard Handouts', 'GATE Sufficient']
        },
        {
          title: 'Convex Optimization Notes',
          authorOrProvider: 'Prof. Parag Singla (IIT Delhi - COL774)',
          description: 'Classroom handouts reviewing convexity definitions, Hessian positivity tests, and constraint bounds.',
          url: '/Topic_Resources/PDFs/convex-1.pdf',
          isLocal: true,
          localPath: '/Topic_Resources/PDFs/convex-1.pdf',
          tags: ['Local PDF', 'IIT Delhi']
        }
      ],
      practice: [
        {
          title: 'Essential Mathematics for Machine Learning Assignments',
          authorOrProvider: 'IIT Roorkee',
          description: 'Week 5 and Week 6 assignments of the IIT Roorkee NOC covering multi-variable optimization and gradients.',
          url: 'https://archive.nptel.ac.in/content/storage2/courses/downloads_new/111107137/noc20_ma35_assignment_Week_5.pdf',
          tags: ['IIT Assignments', 'Gradients']
        },
        {
          title: 'Paul\'s Online Notes Practice Problems',
          authorOrProvider: 'Lamar University',
          description: 'A classic mathematical practice site featuring hundreds of step-by-step calculus limits and optimization problems.',
          url: 'https://tutorial.math.lamar.edu/problems/calci/optimization.aspx',
          tags: ['Practice Sheets', 'Step-by-step Proofs']
        }
      ]
    },
    'programming': {
      id: 'programming',
      name: 'Programming & Algorithms',
      icon: <Terminal className="text-brandPrimary" size={16} />,
      books: [
        {
          title: 'Algorithm Design',
          authorOrProvider: 'Jon Kleinberg & Éva Tardos',
          description: 'A fantastic, structure-based guide on graphs, greedy algorithms, divide-and-conquer (Mergesort/Quicksort), and complexity indices.',
          url: 'https://github.com/aforarup/interview/blob/master/Data%20Structures%20and%20Algorithm/Algorithm%20Books/Algorithm%20Design%20by%20Jon%20Kleinberg,%20Eva%20Tardos.pdf',
          tags: ['Kleinberg & Tardos', 'Core Theory']
        },
        {
          title: 'Data Structures & Algorithms in Python',
          authorOrProvider: 'Goodrich, Tamassia & Goldwasser',
          description: 'Covers sorting algorithms, trees, hash tables, graphs, and basic python operations with clean implementations.',
          url: 'https://ptgmedia.pearsoncmg.com/images/9780134855684/samplepages/9780134855684_Sample.pdf',
          tags: ['Python-focused', 'MIT/Maryland Authors']
        }
      ],
      courses: [
        {
          title: 'Programming, Data Structures and Algorithms using Python',
          authorOrProvider: 'Prof. Madhav Mukund (NPTEL)',
          description: 'Excellent structured series matching the GATE DSAI syllabus perfectly. Covers sorting, heaps, search, hash tables, and graphs in Python.',
          url: 'https://archive.nptel.ac.in/courses/106/106/106106145/',
          tags: ['NPTEL', 'Madhav Mukund']
        },
        {
          title: 'IIT Delhi COL351: Algorithms Course',
          authorOrProvider: 'IIT Delhi Lecture Series',
          description: 'Core undergraduate algorithms course. Covers asymptotic analysis, graph traversals (BFS, DFS), and shortest path formulas (Dijkstra).',
          url: 'https://www.cse.iitd.ac.in/~rjaiswal/Teaching/2022/COL351/lectures.html',
          tags: ['IIT Delhi', 'Asymptotic Theory']
        },
        {
          title: 'Harvard CS50 Algorithms and Python',
          authorOrProvider: 'David J. Malan (Harvard University)',
          description: 'Excellent conceptual visual introductions to sorting algorithms, stacks, queues, and tree structures.',
          url: 'https://www.youtube.com/playlist?list=PLhQjrBD2T3817j24-GogXmWqO5Q5vYy0V',
          tags: ['Harvard CS50', 'Conceptual Playlist']
        }
      ],
      notes: [
        {
          title: 'Data Structures & Graph Traversal Notes',
          authorOrProvider: 'Stanford University (CS97SI)',
          description: 'Slide decks summarizing tree structures, hash tables, binary heaps, and graph algorithms.',
          url: 'https://web.stanford.edu/class/cs97si/03-data-structures.pdf',
          tags: ['Stanford Slides', 'Data Structures']
        },
        {
          title: 'Python Programming Cheat Sheets',
          authorOrProvider: 'University of Berkeley Statistics',
          description: 'Guide detailing clean syntax structures, OOP, file handling, and numpy matrix formats.',
          url: 'https://www.stat.berkeley.edu/~spector/python.pdf',
          tags: ['Berkeley Guides', 'Syntax Refresher']
        }
      ],
      practice: [
        {
          title: 'HackerRank Python & Algorithm Tracks',
          authorOrProvider: 'HackerRank',
          description: 'Curated links to test tree structures, sorting arrays, searching algorithms, queues, and graph routes.',
          url: 'https://www.hackerrank.com/domains/python',
          tags: ['Interactive coding', 'Practice Platform']
        }
      ]
    },
    'dbms': {
      id: 'dbms',
      name: 'Database Management',
      icon: <Database className="text-brandAccent" size={16} />,
      books: [
        {
          title: 'Fundamentals of Database Systems',
          authorOrProvider: 'Elmasri & Navathe (4th Edition)',
          description: 'Essential guide for Entity-Relationship models, relational algebra query structures, SQL statements, and normalization properties.',
          url: 'http://www.uoitc.edu.iq/images/documents/informatics-institute/Competitive_exam/Database_Systems.pdf',
          tags: ['Textbook PDF', 'Elmasri Navathe']
        },
        {
          title: 'Data Mining: Concepts and Techniques (3rd Edition)',
          authorOrProvider: 'Han, Kamber & Pei',
          description: 'The foundation for the Data Warehousing and Mining sections of the GATE syllabus. Covers multidimensional schemas and hierarchies.',
          url: 'https://www.sku.ac.ir/Datafiles/BookLibrary/43/Data-Mining-Concepts-and-Techniques-Han.pdf',
          tags: ['Data Mining', 'Han & Kamber']
        }
      ],
      courses: [
        {
          title: 'Data Base Management System',
          authorOrProvider: 'Prof. Partha Pratim Das (IIT Kharagpur - NPTEL)',
          description: 'Widely appreciated lecture series detailing database design, query evaluation, normal forms (1NF, 2NF, 3NF, BCNF), and transactions.',
          url: 'https://www.youtube.com/playlist?list=PLIwC9bZ0rmjSkm1VRJROX4vP2YMIf4Ebh',
          tags: ['NPTEL', 'IIT Kharagpur']
        },
        {
          title: 'DBMS NPTEL (Covering Warehousing and Mining)',
          authorOrProvider: 'IIT Madras / IIIT Bangalore',
          description: 'Covers physical data structures, relational calculus, and multidimensional indexing structures (B-trees, B+ trees).',
          url: 'https://www.youtube.com/playlist?list=PL9426FE14B809CC41',
          tags: ['NPTEL', 'IIT Madras']
        }
      ],
      notes: [
        {
          title: 'MIT 6.830 Database Systems Lecture Notes',
          authorOrProvider: 'MIT OCW',
          description: 'Comprehensive slides and reference sheets mapping relational algebras and normalization algorithms.',
          url: 'https://ocw.mit.edu/courses/6-830-database-systems-fall-2010/pages/lecture-notes/',
          tags: ['MIT Slides', 'Database Theory']
        },
        {
          title: 'CS 186 Berkeley DBMS Notes',
          authorOrProvider: 'UC Berkeley',
          description: 'Concise, student-focused notes containing step-by-step normalization examples and indexing constraints.',
          url: 'https://inst.eecs.berkeley.edu/~cs186/sp08/notes.html',
          tags: ['UC Berkeley', 'Study Guide']
        }
      ],
      practice: [
        {
          title: 'Relational Algebra Exercise Sets',
          authorOrProvider: 'Stanford University',
          description: 'Stanford\'s open classroom exercises detailing select, project, join, and division query structures.',
          url: 'http://openclassroom.stanford.edu/MainFolder/courses/cs145/old-site/docs/backup/ra-exercises.html',
          tags: ['Relational Algebra', 'Solved Sets']
        },
        {
          title: 'SQL Practice Exercises',
          authorOrProvider: 'Stanford Database Group',
          description: 'Interactive SQL execution examples for joining tables, aggregations, and subqueries.',
          url: 'https://github.com/wangruinju/SQL_Resources/blob/master/Stanford%20SQL%20practice/SQL%20exercise.Rmd',
          tags: ['SQL Queries', 'GitHub Script']
        }
      ]
    },
    'ml': {
      id: 'ml',
      name: 'Machine Learning',
      icon: <Award className="text-brandAccent" size={16} />,
      cheatsheet: {
        title: 'Stanford Machine Learning Super Cheatsheet',
        url: '#',
        localPath: '/Data/Machine-Learning/super-cheatsheet-machine-learning.pdf'
      },
      books: [
        {
          title: 'Machine Learning: A Probabilistic Perspective',
          authorOrProvider: 'Kevin P. Murphy (MIT Press)',
          description: 'Perfect resource for probabilistic ML models (Naive Bayes, GMMs, PCA, Logistic Regression) asked frequently in the GATE exam.',
          url: 'http://noiselab.ucsd.edu/ECE228/Murphy_Machine_Learning.pdf',
          tags: ['Kevin Murphy', 'Probabilistic ML']
        },
        {
          title: 'Learning from Data',
          authorOrProvider: 'Yaser S. Abu-Mostafa (Caltech)',
          description: 'A concise course book explaining bias-variance trade-offs, VC dimensions, linear models, and SVM bounds.',
          url: 'https://openeclass.panteion.gr/modules/document/file.php/PMS152/LEARNING/Abu-Mostafa%20Yaser%20S.%2C%20Malik%20Magdon-Ismail%2C%20Hsuan-Tien%20Lin%20%282012%29%20--%20Learning%20From%20Data_%20A%20short%20course.pdf',
          tags: ['Caltech Core', 'Theoretical ML']
        }
      ],
      courses: [
        {
          title: 'Stanford CS229: Machine Learning Andrew Ng Playlist',
          authorOrProvider: 'Prof. Andrew Ng (Stanford Online)',
          description: 'The world-famous CS229 course. Explains support vector machines, neural networks, bias/variance, clustering, and PCA mathematically.',
          url: 'https://www.youtube.com/watch?v=jGwO_UgTS7I&list=PLoROMvodv4rMiGQp3WXShtMGgzqpfVfbU',
          tags: ['Stanford CS229', 'Andrew Ng']
        },
        {
          title: 'Introduction to Machine Learning (IIT Delhi)',
          authorOrProvider: 'Prof. Parag Singla (IIT Delhi)',
          description: 'Highly aligned with GATE and interview expectations. Excellent lectures on regression, trees, SVMs, and neural nets.',
          url: 'https://www.cse.iitd.ac.in/~parags/teaching/col774/',
          tags: ['IIT Delhi', 'Excellent Slides']
        }
      ],
      notes: [
        {
          title: 'Stanford CS229 Core Lecture Notes',
          authorOrProvider: 'Stanford University',
          description: 'The complete set of CS229 notes. Incredibly detailed equations and derivations for linear and logistic regressions.',
          url: '/Data/Machine-Learning/main_notes.pdf',
          isLocal: true,
          localPath: '/Data/Machine-Learning/main_notes.pdf',
          tags: ['Local PDF', 'Stanford CS229']
        }
      ],
      practice: [
        {
          title: 'Berkeley CS 189 Machine Learning Exam Archive',
          authorOrProvider: 'UC Berkeley',
          description: 'Access actual exams, midterms, and finals with detailed solution sets. Highly aligned with hard-level GATE questions.',
          url: 'https://tbp.berkeley.edu/courses/cs/189/',
          tags: ['Berkeley Exams', 'Challenging Questions']
        },
        {
          title: 'UPenn CIS 520 Machine Learning MCQ Solutions',
          authorOrProvider: 'University of Pennsylvania',
          description: 'Access final exam solutions from 2017 to 2022. Packed with conceptual questions on classification metrics, cross validation, and SVM bounds.',
          url: '/Data/Machine-Learning/final2019_solutions.pdf',
          isLocal: true,
          localPath: '/Data/Machine-Learning/final2019_solutions.pdf',
          tags: ['Local Solutions', 'MCQ Banks']
        }
      ]
    },
    'ai': {
      id: 'ai',
      name: 'Artificial Intelligence',
      icon: <Terminal className="text-brandPrimary" size={16} />,
      cheatsheet: {
        title: 'Stanford AI & Deep Learning Cheatsheet',
        url: '#',
        localPath: '/Data/Artificial-Intelligence/All_cheat_sheet.pdf'
      },
      books: [
        {
          title: 'Artificial Intelligence: A Modern Approach (4th Edition)',
          authorOrProvider: 'Stuart Russell & Peter Norvig (Berkeley)',
          description: 'The primary textbook for AI worldwide. Covers search algorithms (informed, uninformed, adversarial), propositional/predicate logic, and exact inference in Bayesian Networks.',
          url: 'http://aima.cs.berkeley.edu/',
          tags: ['Russell & Norvig', 'Definitive Guide']
        }
      ],
      courses: [
        {
          title: 'An Introduction to Artificial Intelligence (IIT Delhi)',
          authorOrProvider: 'Prof. Mausam (IIT Delhi - NPTEL)',
          description: 'A masterful course covering search, logic, and uncertainty reasoning. Ranked among the best AI courses in India.',
          url: 'https://nptel.ac.in/courses/106102220',
          tags: ['NPTEL', 'IIT Delhi']
        },
        {
          title: 'UC Berkeley CS 188: Introduction to Artificial Intelligence',
          authorOrProvider: 'Prof. Pieter Abbeel (UC Berkeley)',
          description: 'Incredibly popular lectures detailing heuristics, A* search, minimax/alpha-beta pruning, and Markov models with rich visual slides.',
          url: 'https://www.youtube.com/watch?v=16Dir4QqCUg&ab_channel=WebcastDepartmental',
          tags: ['UC Berkeley CS188', 'Video Playlist']
        }
      ],
      notes: [
        {
          title: 'Principles of Artificial Intelligence Course Handouts',
          authorOrProvider: 'Prof. Vasant Honavar (Penn State)',
          description: 'Access detailed handouts covering heuristic search, state spaces, constraint satisfaction, and goal-based agents.',
          url: '/Data/Artificial-Intelligence/handout2.pdf',
          isLocal: true,
          localPath: '/Data/Artificial-Intelligence/handout2.pdf',
          tags: ['Local Handout', 'Study Guide']
        }
      ],
      practice: [
        {
          title: 'CS 188 Berkeley AI Section Handouts',
          authorOrProvider: 'UC Berkeley CS188 Section Leaders',
          description: 'Weekly student discussion handouts featuring excellent solved problems on search steps, variable elimination, and logic puzzles.',
          url: 'http://ai.berkeley.edu/section_handouts.html',
          tags: ['Solved Handouts', 'Weekly Quizzes']
        }
      ]
    }
  };

  // Advanced Interview & MLOps resources
  const interviewPapers = [
    { title: 'Delving Deep into Rectifiers (ReLU & PReLU)', author: 'Kaiming He et al. (2015)', link: 'https://www.cv-foundation.org/openaccess/content_iccv_2015/papers/He_Delving_Deep_into_ICCV_2015_paper.pdf', type: 'DL Core' },
    { title: 'Batch Normalization: Accelerating Deep Network Training', author: 'Ioffe & Szegedy (2015)', link: 'https://arxiv.org/pdf/1502.03167.pdf', type: 'Optimization' },
    { title: 'Deep Residual Learning for Image Recognition (ResNet)', author: 'Kaiming He et al. (2016)', link: 'https://openaccess.thecvf.com/content_cvpr_2016/papers/He_Deep_Residual_Learning_CVPR_2016_paper.pdf', type: 'DL Architecture' },
    { title: 'Dropout: A Simple Way to Prevent Neural Networks from Overfitting', author: 'Srivastava et al. (2014)', link: 'https://www.jmlr.org/papers/volume15/srivastava14a/srivastava14a.pdf', type: 'Regularization' },
    { title: 'Attention Is All You Need (Transformers)', author: 'Vaswani et al. (2017)', link: 'https://arxiv.org/pdf/1706.03762.pdf', type: 'Transformers' },
    { title: 'BERT: Pre-training of Deep Bidirectional Transformers', author: 'Devlin et al. (2018)', link: 'https://arxiv.org/pdf/1810.04805.pdf', type: 'NLP' },
    { title: 'Word2Vec: Distributed Representations of Words and Phrases', author: 'Mikolov et al. (2013)', link: 'https://papers.nips.cc/paper/5021-distributed-representations-of-words-and-phrases-and-their-compositionality.pdf', type: 'NLP Embedding' }
  ];

  const handleDownload = (path: string, fileName: string) => {
    const link = document.createElement('a');
    link.href = path;
    link.setAttribute('download', fileName);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="flex flex-col gap-6 h-full text-gray-200">
      
      {/* 1. HEADER SECTION */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-5 rounded-3xl bg-panelBg/30 border border-borderDark/60 backdrop-blur-md">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="w-2 h-2 rounded-full bg-brandPrimary animate-pulse" />
            <h2 className="text-base font-black tracking-tight text-white uppercase">GATE DA Syllabus Study Hub</h2>
          </div>
          <p className="text-xs text-gray-400">
            Access books, playlists, revision notes, cheatsheets, and question papers directly compiled from the community repository.
          </p>
        </div>

        {/* Global Search Bar */}
        <div className="relative max-w-xs w-full shrink-0">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500" size={14} />
          <input
            type="text"
            placeholder="Search notes, books, courses..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-darkBg border border-borderDark/80 rounded-2xl pl-9 pr-4 py-2 text-xs text-gray-200 focus:outline-none focus:border-brandPrimary/80 transition-all placeholder:text-gray-600"
          />
        </div>
      </div>

      {/* 2. MAIN LAYOUT GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start flex-grow overflow-hidden">
        
        {/* Left Side: Subject Navigator */}
        <div className="lg:col-span-1 flex flex-row lg:flex-col gap-1.5 overflow-x-auto lg:overflow-x-visible shrink-0 pb-2 lg:pb-0">
          <button
            onClick={() => setActiveSubject('pyqs')}
            className={`w-full text-left px-4 py-3 rounded-2xl text-xs font-bold transition-all flex items-center justify-between border ${
              activeSubject === 'pyqs'
                ? 'bg-brandPrimary/15 border-brandPrimary text-white shadow-glow'
                : 'bg-panelBg/20 border-borderDark text-gray-400 hover:text-gray-200 hover:bg-panelBg/45'
            }`}
          >
            <span className="flex items-center gap-2">
              <Award size={14} className="text-brandAccent" />
              <span>PYQs & Syllabus Blueprint</span>
            </span>
            <ChevronRight size={12} className="hidden lg:block shrink-0" />
          </button>

          {Object.values(resourcesData).map((subj) => (
            <button
              key={subj.id}
              onClick={() => setActiveSubject(subj.id)}
              className={`w-full text-left px-4 py-3 rounded-2xl text-xs font-bold transition-all flex items-center justify-between border ${
                activeSubject === subj.id
                  ? 'bg-brandPrimary/15 border-brandPrimary text-white shadow-glow'
                  : 'bg-panelBg/20 border-borderDark text-gray-400 hover:text-gray-200 hover:bg-panelBg/45'
              }`}
            >
              <span className="flex items-center gap-2">
                {subj.icon}
                <span className="truncate">{subj.name}</span>
              </span>
              <ChevronRight size={12} className="hidden lg:block shrink-0" />
            </button>
          ))}

          <button
            onClick={() => setActiveSubject('interview')}
            className={`w-full text-left px-4 py-3 rounded-2xl text-xs font-bold transition-all flex items-center justify-between border ${
              activeSubject === 'interview'
                ? 'bg-brandPrimary/15 border-brandPrimary text-white shadow-glow'
                : 'bg-panelBg/20 border-borderDark text-gray-400 hover:text-gray-200 hover:bg-panelBg/45'
            }`}
          >
            <span className="flex items-center gap-2">
              <Briefcase size={14} className="text-brandPrimary" />
              <span>Interview Guides & Advanced</span>
            </span>
            <ChevronRight size={12} className="hidden lg:block shrink-0" />
          </button>
        </div>

        {/* Right Side: Tab Contents Panel */}
        <div className="lg:col-span-3 h-full overflow-y-auto pr-1">
          
          {/* TAB: PREVIOUS YEAR PAPERS (PYQ) */}
          {activeSubject === 'pyqs' && (
            <div className="flex flex-col gap-6">
              
              {/* Exam Pattern Grid */}
              <div className="glass-panel border border-borderDark/60 rounded-3xl p-6 bg-[#09090f]/35">
                <h3 className="text-sm font-bold text-gray-200 mb-3 flex items-center gap-2">
                  <GraduationCap size={16} className="text-brandPrimary" />
                  GATE Data Science & AI (DA) Exam Pattern
                </h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs">
                  <div className="p-3 bg-darkBg border border-borderDark rounded-2xl">
                    <div className="text-[10px] text-gray-500 font-bold uppercase tracking-wider mb-1">Duration</div>
                    <div className="font-bold text-gray-200">3 Hours (180 mins)</div>
                  </div>
                  <div className="p-3 bg-darkBg border border-borderDark rounded-2xl">
                    <div className="text-[10px] text-gray-500 font-bold uppercase tracking-wider mb-1">Total Marks</div>
                    <div className="font-bold text-gray-200">100 Marks</div>
                  </div>
                  <div className="p-3 bg-darkBg border border-borderDark rounded-2xl">
                    <div className="text-[10px] text-gray-500 font-bold uppercase tracking-wider mb-1">Mark Split</div>
                    <div className="font-bold text-gray-200">15 GA + 85 Subject</div>
                  </div>
                  <div className="p-3 bg-darkBg border border-borderDark rounded-2xl">
                    <div className="text-[10px] text-gray-500 font-bold uppercase tracking-wider mb-1">Questions Types</div>
                    <div className="font-bold text-gray-200">MCQs, MSQs, NATs</div>
                  </div>
                </div>

                <div className="mt-4 p-3 bg-brandRed/10 border border-brandRed/20 rounded-2xl text-[11px] text-gray-300 leading-relaxed">
                  <strong>Negative Marking In MCQ:</strong> 1/3 penalty for 1-mark options; 2/3 penalty for 2-mark options. 
                  <span className="text-brandGreen font-semibold ml-1">No negative penalty applies for MSQ or NAT questions.</span>
                </div>
              </div>

              {/* PYQ Papers Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                
                {/* 2025 PYQ */}
                <div className="glass-panel border border-borderDark/60 rounded-3xl p-5 hover:border-brandPrimary/40 transition-all duration-300 flex flex-col justify-between gap-4">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="px-2.5 py-0.5 rounded-full text-[9px] bg-brandAccent/20 text-brandAccent font-bold uppercase tracking-wider">
                        GATE 2025 (IIT Roorkee)
                      </span>
                      <Award size={16} className="text-brandAccent" />
                    </div>
                    <h4 className="text-sm font-black text-gray-200">GATE DA 2025 Question Paper</h4>
                    <p className="text-[11px] text-gray-500 mt-1 leading-relaxed">
                      Complete questions from the second official GATE Data Science & AI examination, with detailed answer verification keys.
                    </p>
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => handleDownload('/PYQ/DA.PYQ.2025.pdf', 'GATE_DA_2025_Question_Paper.pdf')}
                      className="flex-1 py-2 rounded-xl bg-brandPrimary text-white hover:bg-brandPrimary/80 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <Download size={13} /> Paper (PDF)
                    </button>
                    <button
                      onClick={() => handleDownload('/PYQ/DA.PYQ.Keys.2025.pdf', 'GATE_DA_2025_Answer_Keys.pdf')}
                      className="py-2 px-3 rounded-xl bg-darkBg border border-borderDark hover:border-gray-500 font-semibold text-xs text-gray-300 transition-colors"
                    >
                      Answer Key
                    </button>
                  </div>
                </div>

                {/* 2024 PYQ */}
                <div className="glass-panel border border-borderDark/60 rounded-3xl p-5 hover:border-brandPrimary/40 transition-all duration-300 flex flex-col justify-between gap-4">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="px-2.5 py-0.5 rounded-full text-[9px] bg-brandPrimary/20 text-brandPrimary font-bold uppercase tracking-wider">
                        GATE 2024 (IISc Bangalore)
                      </span>
                      <Award size={16} className="text-brandPrimary" />
                    </div>
                    <h4 className="text-sm font-black text-gray-200">GATE DA 2024 Question Paper</h4>
                    <p className="text-[11px] text-gray-500 mt-1 leading-relaxed">
                      The pioneer question set that established the syllabus blueprint, marking patterns, and mathematical depth levels.
                    </p>
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => handleDownload('/PYQ/DA.PYQ.2024.pdf', 'GATE_DA_2024_Question_Paper.pdf')}
                      className="flex-1 py-2 rounded-xl bg-brandPrimary text-white hover:bg-brandPrimary/80 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <Download size={13} /> Paper (PDF)
                    </button>
                    <button
                      onClick={() => handleDownload('/PYQ/DA.PYQ.Keys.2024.pdf', 'GATE_DA_2024_Answer_Keys.pdf')}
                      className="py-2 px-3 rounded-xl bg-darkBg border border-borderDark hover:border-gray-500 font-semibold text-xs text-gray-300 transition-colors"
                    >
                      Answer Key
                    </button>
                  </div>
                </div>

              </div>

              {/* Sample Paper & Official Syllabus */}
              <div className="glass-panel border border-borderDark/60 rounded-3xl p-5 flex flex-col md:flex-row items-center justify-between gap-4 bg-[#09090f]/15">
                <div>
                  <h4 className="text-xs font-bold text-gray-200">Official IISc Sample Question Set</h4>
                  <p className="text-[11px] text-gray-500 mt-0.5 leading-relaxed">
                    Prior to releasing the 2024 paper, IISc published a sample paper outlining the complexity levels expected.
                  </p>
                </div>
                <a
                  href="https://gate2024.iisc.ac.in/wp-content/uploads/2023/11/GATE2024DASampleQuestionPaperFinal.pdf"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2 rounded-xl bg-darkBg border border-borderDark hover:border-brandPrimary text-xs font-bold text-gray-300 transition-all flex items-center gap-1.5 hover:text-white"
                >
                  <ExternalLink size={13} /> Open Sample Paper
                </a>
              </div>

            </div>
          )}

          {/* TAB: SUBJECT-SPECIFIC RESOURCES */}
          {activeSubject !== 'pyqs' && activeSubject !== 'interview' && (
            (() => {
              const subj = resourcesData[activeSubject];
              if (!subj) return null;

              // Filter logic for search query
              const filterResource = (item: ResourceItem) => {
                if (!searchQuery) return true;
                const query = searchQuery.toLowerCase();
                return item.title.toLowerCase().includes(query) ||
                       item.authorOrProvider.toLowerCase().includes(query) ||
                       item.description.toLowerCase().includes(query);
              };

              const filteredBooks = subj.books.filter(filterResource);
              const filteredCourses = subj.courses.filter(filterResource);
              const filteredNotes = subj.notes.filter(filterResource);
              const filteredPractice = subj.practice.filter(filterResource);

              const hasResults = filteredBooks.length > 0 || filteredCourses.length > 0 || 
                                 filteredNotes.length > 0 || filteredPractice.length > 0;

              return (
                <div className="flex flex-col gap-6">
                  
                  {/* Subject Cheat Sheet Header (If Available) */}
                  {subj.cheatsheet && (
                    <div className="glass-panel border border-borderDark/60 rounded-3xl p-5 bg-gradient-to-r from-brandPrimary/10 to-brandAccent/10 flex flex-col md:flex-row items-center justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-2xl bg-brandPrimary/20 flex items-center justify-center shrink-0">
                          <FileText size={18} className="text-brandPrimary" />
                        </div>
                        <div>
                          <h3 className="text-xs font-bold text-gray-200 uppercase tracking-wider">Subject Quick Reference</h3>
                          <h4 className="text-sm font-black text-white mt-0.5">{subj.cheatsheet.title}</h4>
                        </div>
                      </div>
                      <button
                        onClick={() => handleDownload(subj.cheatsheet!.localPath, subj.cheatsheet!.title + '.pdf')}
                        className="w-full md:w-auto px-4 py-2 rounded-xl bg-brandPrimary hover:bg-brandPrimary/80 font-bold text-xs flex items-center justify-center gap-1.5 transition-all text-white shrink-0 shadow-glow"
                      >
                        <Download size={13} /> Download Cheatsheet (PDF)
                      </button>
                    </div>
                  )}

                  {!hasResults ? (
                    <div className="text-center text-gray-500 py-12">
                      No resources found matching "{searchQuery}" under {subj.name}.
                    </div>
                  ) : (
                    <>
                      {/* 1. BOOKS SECTION */}
                      {filteredBooks.length > 0 && (
                        <div className="flex flex-col gap-3">
                          <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400 flex items-center gap-2 border-b border-borderDark/30 pb-2">
                            <Book size={14} className="text-brandPrimary" /> Standard Syllabus Textbooks
                          </h3>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {filteredBooks.map((book, idx) => (
                              <div key={idx} className="p-4 rounded-2xl bg-panelBg/20 border border-borderDark/50 hover:border-borderDark transition-all flex flex-col justify-between gap-3">
                                <div>
                                  <div className="flex flex-wrap gap-1.5 mb-1.5">
                                    {book.tags?.map(t => (
                                      <span key={t} className="px-2 py-0.5 rounded-full text-[8px] font-black uppercase bg-[#18182b] text-brandAccent border border-borderDark">
                                        {t}
                                      </span>
                                    ))}
                                  </div>
                                  <h4 className="text-xs font-bold text-white leading-relaxed">{book.title}</h4>
                                  <span className="text-[10px] text-gray-500 block font-medium">by {book.authorOrProvider}</span>
                                  <p className="text-[11px] text-gray-400 mt-2 leading-relaxed">{book.description}</p>
                                </div>

                                {book.isLocal ? (
                                  <button
                                    onClick={() => handleDownload(book.localPath!, book.title + '.pdf')}
                                    className="py-1.5 rounded-lg bg-darkBg hover:bg-darkBg/80 border border-borderDark text-xs font-bold text-brandPrimary flex items-center justify-center gap-1.5 transition-colors"
                                  >
                                    <Download size={12} /> Download Local Book
                                  </button>
                                ) : (
                                  <a
                                    href={book.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="py-1.5 rounded-lg bg-darkBg hover:bg-darkBg/80 border border-borderDark text-xs font-bold text-gray-300 hover:text-white flex items-center justify-center gap-1.5 transition-colors text-center"
                                  >
                                    <ExternalLink size={12} /> Read Online
                                  </a>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* 2. REVISION NOTES */}
                      {filteredNotes.length > 0 && (
                        <div className="flex flex-col gap-3 mt-2">
                          <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400 flex items-center gap-2 border-b border-borderDark/30 pb-2">
                            <FileText size={14} className="text-brandAccent" /> Subject-wise Notes & Handouts
                          </h3>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {filteredNotes.map((note, idx) => (
                              <div key={idx} className="p-4 rounded-2xl bg-panelBg/20 border border-borderDark/50 hover:border-borderDark transition-all flex flex-col justify-between gap-3">
                                <div>
                                  <div className="flex flex-wrap gap-1.5 mb-1.5">
                                    {note.tags?.map(t => (
                                      <span key={t} className="px-2 py-0.5 rounded-full text-[8px] font-black uppercase bg-[#18182b] text-brandGreen border border-borderDark">
                                        {t}
                                      </span>
                                    ))}
                                  </div>
                                  <h4 className="text-xs font-bold text-white leading-relaxed">{note.title}</h4>
                                  <span className="text-[10px] text-gray-500 block font-medium">Provider: {note.authorOrProvider}</span>
                                  <p className="text-[11px] text-gray-400 mt-2 leading-relaxed">{note.description}</p>
                                </div>

                                {note.isLocal ? (
                                  <button
                                    onClick={() => handleDownload(note.localPath!, note.title + '.pdf')}
                                    className="py-1.5 rounded-lg bg-darkBg hover:bg-darkBg/80 border border-borderDark text-xs font-bold text-brandPrimary flex items-center justify-center gap-1.5 transition-colors"
                                  >
                                    <Download size={12} /> Download PDF
                                  </button>
                                ) : (
                                  <a
                                    href={note.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="py-1.5 rounded-lg bg-darkBg hover:bg-darkBg/80 border border-borderDark text-xs font-bold text-gray-300 hover:text-white flex items-center justify-center gap-1.5 transition-colors text-center"
                                  >
                                    <ExternalLink size={12} /> View Notes
                                  </a>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* 3. COURSES & PLAYLISTS */}
                      {filteredCourses.length > 0 && (
                        <div className="flex flex-col gap-3 mt-2">
                          <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400 flex items-center gap-2 border-b border-borderDark/30 pb-2">
                            <Video size={14} className="text-brandGreen" /> Video Playlists & Online Courses
                          </h3>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {filteredCourses.map((course, idx) => (
                              <div key={idx} className="p-4 rounded-2xl bg-panelBg/20 border border-borderDark/50 hover:border-borderDark transition-all flex flex-col justify-between gap-3">
                                <div>
                                  <div className="flex flex-wrap gap-1.5 mb-1.5">
                                    {course.tags?.map(t => (
                                      <span key={t} className="px-2 py-0.5 rounded-full text-[8px] font-black uppercase bg-[#18182b] text-brandPrimary border border-borderDark">
                                        {t}
                                      </span>
                                    ))}
                                  </div>
                                  <h4 className="text-xs font-bold text-white leading-relaxed">{course.title}</h4>
                                  <span className="text-[10px] text-gray-500 block font-medium">Instructor: {course.authorOrProvider}</span>
                                  <p className="text-[11px] text-gray-400 mt-2 leading-relaxed">{course.description}</p>
                                </div>

                                <a
                                  href={course.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="py-1.5 rounded-lg bg-darkBg hover:bg-darkBg/80 border border-borderDark text-xs font-bold text-brandGreen flex items-center justify-center gap-1.5 transition-colors text-center"
                                >
                                  <ExternalLink size={12} /> Watch Playlist
                                </a>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* 4. PRACTICE PROBLEMS */}
                      {filteredPractice.length > 0 && (
                        <div className="flex flex-col gap-3 mt-2">
                          <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400 flex items-center gap-2 border-b border-borderDark/30 pb-2">
                            <HelpCircle size={14} className="text-brandAccent" /> Practice Assignments & MCQ Banks
                          </h3>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {filteredPractice.map((prac, idx) => (
                              <div key={idx} className="p-4 rounded-2xl bg-panelBg/20 border border-borderDark/50 hover:border-borderDark transition-all flex flex-col justify-between gap-3">
                                <div>
                                  <div className="flex flex-wrap gap-1.5 mb-1.5">
                                    {prac.tags?.map(t => (
                                      <span key={t} className="px-2 py-0.5 rounded-full text-[8px] font-black uppercase bg-[#18182b] text-brandRed border border-borderDark">
                                        {t}
                                      </span>
                                    ))}
                                  </div>
                                  <h4 className="text-xs font-bold text-white leading-relaxed">{prac.title}</h4>
                                  <span className="text-[10px] text-gray-500 block font-medium">Provider: {prac.authorOrProvider}</span>
                                  <p className="text-[11px] text-gray-400 mt-2 leading-relaxed">{prac.description}</p>
                                </div>

                                <a
                                  href={prac.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="py-1.5 rounded-lg bg-darkBg hover:bg-darkBg/80 border border-borderDark text-xs font-bold text-gray-300 hover:text-white flex items-center justify-center gap-1.5 transition-colors text-center"
                                >
                                  <ExternalLink size={12} /> Start Solving
                                </a>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </>
                  )}
                </div>
              );
            })()
          )}

          {/* TAB: INTERVIEW PREP & ADVANCED READS */}
          {activeSubject === 'interview' && (
            <div className="flex flex-col gap-6">
              
              {/* Interview Roadmaps Banner */}
              <div className="glass-panel border border-borderDark/60 rounded-3xl p-5 bg-gradient-to-r from-brandAccent/10 to-brandPrimary/10 flex flex-col md:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-brandAccent/20 flex items-center justify-center shrink-0">
                    <Map size={18} className="text-brandAccent" />
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-gray-200 uppercase tracking-wider">Visual Guide Map</h3>
                    <h4 className="text-sm font-black text-white mt-0.5">Chip Huyen MLOps Roadmap (Complete Guide)</h4>
                  </div>
                </div>

                <div className="flex gap-2 w-full md:w-auto">
                  <button
                    onClick={() => setIsRoadmapOpen(true)}
                    className="flex-1 md:flex-none px-4 py-2 rounded-xl bg-brandPrimary hover:bg-brandPrimary/80 font-bold text-xs flex items-center justify-center gap-1.5 transition-all text-white shadow-glow"
                  >
                    <Info size={13} /> View Roadmap
                  </button>
                  <button
                    onClick={() => handleDownload('/Data/Interview/MLOPs/mlops_page-0001.jpg', 'MLOps_Roadmap.jpg')}
                    className="px-3 py-2 rounded-xl bg-darkBg border border-borderDark hover:border-gray-500 font-semibold text-xs text-gray-300 transition-colors"
                  >
                    Download Map
                  </button>
                </div>
              </div>

              {/* MLOps Roadmap Modal Overlay */}
              {isRoadmapOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md">
                  <div className="relative max-w-4xl w-full max-h-[90vh] bg-darkBg/95 border border-borderDark rounded-3xl p-6 overflow-auto flex flex-col gap-4">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-bold text-white uppercase tracking-wider">MLOps Engineering Learning Roadmap</h3>
                      <button 
                        onClick={() => setIsRoadmapOpen(false)}
                        className="px-3 py-1.5 rounded-xl bg-panelBg border border-borderDark text-xs font-bold hover:text-white"
                      >
                        Close
                      </button>
                    </div>
                    <img 
                      src="/Data/Interview/MLOPs/mlops_page-0001.jpg" 
                      alt="MLOps Roadmap Guide" 
                      className="w-full h-auto rounded-2xl border border-borderDark object-contain"
                    />
                  </div>
                </div>
              )}

              {/* IIT MSR/AI Interview Experiences */}
              <div className="glass-panel border border-borderDark/60 rounded-3xl p-6">
                <h3 className="text-sm font-black text-gray-200 mb-3 flex items-center gap-2 uppercase tracking-wide">
                  <GraduationCap size={16} className="text-brandPrimary" />
                  IIT Masters (MSR) & AI Interview Logs
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <a
                    href="https://gateoverflow.in/blog/14429/iit-bombay-%26-delhi-ms-interview-experience-minds-%26-cminds"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-4 rounded-2xl bg-darkBg/40 border border-borderDark/60 hover:border-brandPrimary transition-all duration-300 group"
                  >
                    <h4 className="text-xs font-bold text-gray-200 group-hover:text-brandPrimary transition-colors">IIT Bombay & Delhi MS</h4>
                    <span className="text-[9px] text-brandAccent font-bold uppercase tracking-wider block mt-1">MINDS & CMInDS</span>
                    <p className="text-[10px] text-gray-500 mt-2 leading-relaxed">
                      Actual interview questions asked in linear algebra and probability for AI streams.
                    </p>
                  </a>

                  <a
                    href="https://www.reddit.com/r/GATEtard/comments/1kfakyn/iit_indore_msr_interview_experience/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-4 rounded-2xl bg-darkBg/40 border border-borderDark/60 hover:border-brandPrimary transition-all duration-300 group"
                  >
                    <h4 className="text-xs font-bold text-gray-200 group-hover:text-brandPrimary transition-colors">IIT Indore MSR Experience</h4>
                    <span className="text-[9px] text-brandGreen font-bold uppercase tracking-wider block mt-1">Reddit Guide</span>
                    <p className="text-[10px] text-gray-500 mt-2 leading-relaxed">
                      Detailed review of question difficulty on eigenvectors and multivariate calculus.
                    </p>
                  </a>

                  <a
                    href="https://gateoverflow.in/blog/15907/iit-delhi-masters-research-ai-experience"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-4 rounded-2xl bg-darkBg/40 border border-borderDark/60 hover:border-brandPrimary transition-all duration-300 group"
                  >
                    <h4 className="text-xs font-bold text-gray-200 group-hover:text-brandPrimary transition-colors">IIT Delhi MSR AI Blog</h4>
                    <span className="text-[9px] text-brandRed font-bold uppercase tracking-wider block mt-1">Gate Overflow</span>
                    <p className="text-[10px] text-gray-500 mt-2 leading-relaxed">
                      Discussion about research interview topics including clustering and SVD parameters.
                    </p>
                  </a>
                </div>
              </div>

              {/* Classic Deep Learning / NLP Research Papers */}
              <div className="glass-panel border border-borderDark/60 rounded-3xl p-6">
                <h3 className="text-sm font-black text-gray-200 mb-3 flex items-center gap-2 uppercase tracking-wide">
                  <Book size={16} className="text-brandGreen" />
                  Classic Deep Learning & NLP Research Papers
                </h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left border-collapse">
                    <thead>
                      <tr className="border-b border-borderDark/40 text-gray-500">
                        <th className="pb-2.5 font-bold uppercase text-[9px] tracking-wider">Research Title</th>
                        <th className="pb-2.5 font-bold uppercase text-[9px] tracking-wider">Authors / Date</th>
                        <th className="pb-2.5 font-bold uppercase text-[9px] tracking-wider">Domain</th>
                        <th className="pb-2.5 text-right font-bold uppercase text-[9px] tracking-wider">Link</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-borderDark/20">
                      {interviewPapers.map((paper, idx) => (
                        <tr key={idx} className="hover:bg-panelBg/20 transition-all">
                          <td className="py-2.5 font-bold text-gray-200">{paper.title}</td>
                          <td className="py-2.5 text-gray-400">{paper.author}</td>
                          <td className="py-2.5">
                            <span className="px-2 py-0.5 rounded-full bg-[#18182b] text-[9px] font-black uppercase text-brandAccent border border-borderDark">
                              {paper.type}
                            </span>
                          </td>
                          <td className="py-2.5 text-right">
                            <a
                              href={paper.link}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-brandPrimary hover:underline inline-flex items-center gap-1 font-bold"
                            >
                              Open <ExternalLink size={10} />
                            </a>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

            </div>
          )}

        </div>

      </div>

    </div>
  );
};
