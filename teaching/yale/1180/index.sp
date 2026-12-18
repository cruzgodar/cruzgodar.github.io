@@@
	import { card, externalCard, imageLinks } from "../../../build/spruce.js";
@@@

Welcome to Math 1180! We'll use this page for all of the homework and any other files we may need. You might want to bookmark this page --- you don't need to sign into Canvas to get to it.



## General Resources

@imageLinks([
	{ url: "syllabus", forCard: true, name: "Syllabus" },
])



## Interactive Notes

@imageLinks([
	"notes/calc-1-review",
	"notes/coordinate-systems",
	"notes/dot-and-cross-products",
	"notes/functions-of-multiple-variables",
	"notes/partial-derivatives",
	"notes/multivariable-chain-rule",
	"notes/gradients",
	"notes/multivariable-optimization",
	"notes/boundary-optimization",
	"notes/vectors-and-matrices",
	"notes/row-reduction",
	"notes/bases",
	"notes/linear-transformations",
	"notes/determinants",
	"notes/least-squares",
])



## Homework

@imageLinks([
	{ url: "homework-1", forCard: true, name: "Problem Set 1" },
	{ url: "homework-2", forCard: true, name: "Problem Set 2" },
	{ url: "homework-3", forCard: true, name: "Problem Set 3" },
	{ url: "homework-4", forCard: true, name: "Problem Set 4" },
	{ url: "homework-5", forCard: true, name: "Problem Set 5" },
	{ url: "homework-6", forCard: true, name: "Problem Set 6" },
	{ url: "homework-7", forCard: true, name: "Problem Set 7" },
	{ url: "homework-8", forCard: true, name: "Problem Set 8" },
	{ url: "homework-9", forCard: true, name: "Problem Set 9" },
	{ url: "homework-10", forCard: true, name: "Problem Set 10" },
])



## Exam Materials

@imageLinks([
	{ url: "exams/midterm-1-note-sheet/midterm-1-note-sheet.pdf", name: "Midterm 1 Formula Sheet" },
	{ url: "exams/practice-midterm-1/practice-midterm-1.pdf", name: "Practice Midterm 1" },
	{ url: "exams/practice-midterm-1-solutions/practice-midterm-1-solutions.pdf", name: "Practice Midterm 1 Solutions" },
	{ url: "exams/midterm-1-solutions/midterm-1-solutions.pdf", name: "Midterm 1 Solutions" },

	{ url: "exams/midterm-2-note-sheet/midterm-2-note-sheet.pdf", name: "Midterm 2 Formula Sheet" },
	{ url: "exams/practice-midterm-2/practice-midterm-2.pdf", name: "Practice Midterm 2" },
	{ url: "exams/practice-midterm-2-solutions/practice-midterm-2-solutions.pdf", name: "Practice Midterm 2 Solutions" },
	{ url: "exams/midterm-2-solutions/midterm-2-solutions.pdf", name: "Midterm 2 Solutions" },

	{ url: "exams/final-note-sheet/final-note-sheet.pdf", name: "Final Exam Formula Sheet" },
	{ url: "exams/practice-final/practice-final.pdf", name: "Practice Final Exam" },
	{ url: "exams/practice-final-solutions/practice-final-solutions.pdf", name: "Practice Final Exam Solutions" },
])

@externalCard{homework-1}
@externalCard{homework-2}
@externalCard{homework-3}
@externalCard{homework-4}
@externalCard{homework-5}
@externalCard{homework-6}
@externalCard{homework-7}
@externalCard{homework-8}
@externalCard{homework-9}
@externalCard{homework-10}

@card{syllabus}[Math 1180: Introduction to Functions of Several Variables][[
	
	Instructor: Cruz Godar (<a href="mailto:cruz.godar@@yale.edu">cruz.godar@@yale.edu</a>)

	Class meetings: 9--10:15 AM Tuesdays and Thursdays in WTS A30
	
	Student drop-in hours: Tuesdays 3--5 PM and Wednesdays 4--5 PM in KT 727, and Thursdays 4--5 PM in WLH 004
	
	
	
	## What materials will I need?
	
	Not many! While we have textbooks for this class, they are completely optional. Between the notes and homework on the website, we have everything a textbook would provide, but with the benefit of staying much more in sync with the course. If you'd like books regardless, either for extra practice problems beyond the homework or just a different perspective on the course material, the freely-available <a href="https://assets.openstax.org/oscms-prodcms/media/documents/Calculus_Volume_3_-_WEB.pdf">Calculus Volume 3</a> by Herman and Strang is a good resource for the calculus portion of the course. For the linear algebra portion, <a href="https://www.3blue1brown.com/topics/linear-algebra">3Blue1Brown's video series</a> is a fantastic expository resource. For a more traditional textbook experience, <a href="https://math.sci.ccny.cuny.edu/document/Nicholson-Linear+Algebra+with+Applications2018.pdf">Linear Algebra with Applications</a> by Nicholson is free and will do nicely.
	
	
	
	## What will I be graded on?
	
	Your grade is determined by your class participation and scores on a number of different assignments, weighted as follows:
	
	- In-class participation: 5%
	- Reading quizzes: 5%
	- Problem sets: 15%
	- Exams: 75%

	The 75% comprising your exam score breaks down into one of the following, whichever is highest:
	- 25% midterm 1 + 25% midterm 2 + 25% final exam
	- 10% midterm 1 + 30% midterm 2 + 35% final exam
	- 30% midterm 1 + 15% midterm 2 + 30% final exam
	
	More on all of these in the coming sections!



	## How should I prepare for class?
	
	You'll need to read the day's notes on this website *before* coming to class, since there will be reading quizzes on Canvas. These are intended to check that you've read the notes thoroughly, but not that you've mastered it all! The goal is just for class meetings to not be your first time engaging with the material.
	
	
	
	## What will class meetings be like?
	
	We'll spend our class time covering the material from the notes. We may not always have time to cover everything in full detail, so you'll want to use the notes both before and after class as a reference.
	
	The notes contain exercises, color-coded blue. We'll do these in class as think-pair-share worksheets --- you'll first have a few minutes to begin the problem on your own, and then you'll get into pairs for the bulk of the time to compare your approaches and finish the problem together on your own worksheet. You'll turn your worksheets in at the end of class with your name and your partner's for participation credit (i.e. you won't be graded on correctness). As we progress through the notes, I'll also update them with solutions to past exercises to help with reviewing material.



	## What if I can't make it to class?

	The notes serve as a reference to help you catch up on material --- they're intended to be as close a replacement to class itself as possible, and if you ask me what you missed on a day, I'll always direct you to them. I also recommend consulting with others in the class!

	If you're sick, I ask that you stay home. However, I understand that that may not always be possible, and if you choose to come to class, please wear a mask out of respect to your classmates and myself. Thank you!
	
	
	
	## What will the homework be like?
	
	The problem sets are available on this site and are due weekly on Thursday nights (starting in week 2). We will have shorter problem sets due on the Mondays before exams.

	**All homework is graded for completeness; that is, only whether you've given a thorough attempt to each problem, with all of your work and justification shown.** When you submit your homework, you'll also complete a small bit of feedback on how you found the difficulty of the problems, and you'll select three problems that you would like our grader to give you detailed feedback on. The purpose of this policy is to emphasize learning from the homework rather than just arriving at the right answer.

	Math 1180 is an economics-focused course, and while I am not trained in economics, I am endeavoring to add small portions of economics-related questions to each homework. These never assume prior economics knowlege, and you are not responsible for learning the economics on them for the exams, only the calculus. If an economics problem (or any other field) appears on an exam as an applied problem, the necessary background will always be provided, like on the homework.

	All of our homework is submitted through Gradescope. One option is to handwrite your work and then scan it with a scanning app that produces PDFs (e.g. the scanner in the Files app on iOS or Adobe Scan on Android). Another option that I highly recommend is to try typing your homework with Latex. This is how scientific papers and books (and our notes and homework) are written, and it has the benefit of being easily editable if you make a mistake part of the way through a problem. The simplest way to get started is to make an account at <a href="https://www.overleaf.com">Overleaf</a>, and to make things as easy as possible, there's an option to download every homework as a Latex file. Typing your homework is completely optional, but I encourage you to give it a shot! If you plan to go into any STEM field, this is something you'll have to learn eventually, and it's a lot easier than you might expect.

	You are more than welcome studying and working on homework in groups, so long as the final work you submit is your own. It's both helpful and good practice to work with others --- part of the reason we have group work is to help build those friendships!



	## What about generative AI?

	Modern LLMs (large language models) have the ability to create and solve math problems, including more abstract questions that require complex reasoning. These tools can be profoundly useful, and I sometimes make use of them myself when programming. In the context of a college course, however, it is strikingly easy to undermine your own learning with them. The purpose of working on the homework isn't to do a perfect job on every problem, nor is the homework a perfect reflection of the types of questions that appear on exams. Instead, the homework exists to help you build mathematical fluency, both in this course's specific material and in more broad, transferable ways. Learning math is very much like learning a language, and using LLMs to solve homework problems for you, in whole or in part, is like using Google Translate to complete a language assignment --- the technology has its uses, but in this particular context, its role as a tool that helps you build fluency is narrow. Some ways in which LLMs *can* help include using them to generate practice problems if you're finished with the homework and looking to study more, or having them explain a topic to get a different perspective if the notes, lectures, and my student drop-in hours haven't been quite enough.
	
	In terms of both grades and learning outcomes, the homework exists to challenge and prepare you for the exams, which are worth most of the credit. To that end, **the use of AI on the problem sets is prohibited**. It is my belief you will get much more out of the homework if you actively collaborate with your classmates and attend peer tutoring and/or my student drop-in hours.
	
	
	
	## What should I expect from the exams?
	
	All of our exams are cumulative. The two midterm exams take up the full 75 minutes of class and will have multiple-choice and short-answer portions, as well as longer multi-part questions; I'll provide a practice exam before each one that comes from when I previously taught this course. No calculators are allowed, nor are any note sheets allowed. However, there will be a one-page sheet of formulas on the exam that we decide on collecively as a class. I reserve the right to assign seating for the exams.
	
	Midterm 1: October 8th, 9--10:15 AM (during class).
	Midterm 2: November 19th, 9--10:15 AM (during class).
	Final exam: December 17th, 9 AM--12:30 PM.



	## What does success look like?
	
	As a first-year college course, we have a wide range of learning goals! Over the course of the semester, you'll have the opportunity to practice:

	- Thinking critically about novel situations in the context of the mathematics we learn.
	- Applying multivariable calculus and linear algebra to real-world situations and contexts, including those relevant to your personal experiences, past and future.
	- Developing metacognitive thinking to evaluate your own learning practices and study strategies.

	Regarding specific mathematical goals, we will learn how to:
	
	- Understand and interact with representations of 3D space.
	- Understand and apply the dot and cross products to vectors in 3D space.
	- Plot and interpret functions of multiple variables.
	- Evaluate and interpret partial derivatives, including with the multivariable Chain Rule.
	- Optimize functions of multiple variables, including with the method of Lagrange multipliers.

	- Represent systems of linear equations as matrices.
	- Understand how and when such systems can be solved.
	- Understand linear transformations, their inverses, and their null and column spaces through the lenses of functions and matrices.
	- Compute and interpret determinants of square matrices.
	- Approximate matrix equations by using the method of least squares (if time permits).

	Success is absolutely not limited to your performance in the course, however. Please take care of your mental, physical and emotional health; it's both far more important than and necessary for your academic success. Yale offers many resources to support you in these ways --- a good place to start is <a href="https://yalewell.yale.edu">Yale Well</a>.


	
	## What are the best things I can do to succeed academically?
	
	The most important things to focus on are (fittingly) the ones worth credit: coming to class and completing the homework early are crucial to staying on top of all the material. Outside of class, you should expect to spend at least 8 hours per week on homework and studying if you're fully comfortable with all of the prerequisites for the class, and more than that if not. Mathematics broadly is a challenging subject, and this course should challenge every student at some point --- so don't panic when that happens! It's just an indication that you may want to devote more time to the course (at least temporarily).

	Beyond the assignments worth credit, the single best thing you can do is **show up to at least one student drop-in hour per week**. Regularly attending them is a great way to make sure you're putting in that time --- even if you don't have any questions, it's a communal environment where you can focus on homework and get help if any questions do come up. I schedule student drop-in hours with the goal of making every student able to attend at least one, but if none of my scheduled hours works for you, please feel free to email me to schedule a time to meet outside of them!

	Our course is also fortunate to have Nathan Mak as a peer tutor! Nathan will hold drop-in peer tutoring every Monday and Thursday from 7 to 9 PM in WLH 205, beginning on September 10th. I highly encourage attending!

	Student Accessibility Services is an excellent resource that helps students with varied learning challenges succeed and thrive academically. If you're already registered with SAS, please forward your accommodation letter to me as soon as possible, ideally in week 1. If you think SAS could be a benefit to you, please <a href="https://sas.yale.edu/students/accommodations/exams">reach out to them</a>! It can take a little while before everything goes through, so the sooner the better.
	
	
	
	## What is the policy regarding late work and make-ups?
	
	The reading quizzes can be submitted up to one day late: Canvas is set to deduct 2% per hour after the due date. The homework cannnot be submitted late without a Dean's Extension. A Dean's Extension is required to make up an exam.
	
	
	
	## Is there anything else I should know?
	
	Like all instructors, I am a <a href="https://oiea.yale.edu/reporting-requirements">designated reporter</a>, which means I am required to report many types of sensitive information. Please see the link for more details.
	
	A brief word on conduct: this university exists for your benefit! If there is something that could be improved, please don't hesitate to let me know. In turn, university students are also held to a high standard. Academic dishonesty in any form --- submitting work copied from others (human or otherwise) as your own, submitting work technically written by you but whose substance is taken from others and you don't understand it, using prohibited materials on exams, etc. --- will not be tolerated.
	
]]