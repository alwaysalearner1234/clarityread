import type { ClarityResponse } from '../types.ts';

export interface SampleLecture {
  id: string;
  label: string;
  course: string;
  rawText: string;
  precomputed: ClarityResponse;
}

export const SAMPLE_LECTURES: SampleLecture[] = [
  {
    id: 'os-deadlocks',
    label: 'OS Deadlocks',
    course: 'CS 320 · Operating Systems',
    rawText: `In multiprogramming operating systems, a deadlock constitutes a permanent state of indefinite blocking wherein a set of concurrent processes each wait indefinitely for an event that can only be triggered by another process within the same cyclic dependency graph. Unlike transient resource contention or livelock—where threads continuously alter execution states without progressing—deadlocked processes remain suspended in a quiescent waiting queue while retaining exclusive ownership of previously allocated non-preemptible kernel objects. According to Coffman's formal characterization, a deadlock situation can arise if and only if four necessary conditions hold simultaneously within the resource-allocation topology: mutual exclusion, wherein at least one resource must be held in a non-sharable mode; hold-and-wait, whereby a process currently holding at least one resource requests additional resources held by competing processes; no preemption, stipulating that resources cannot be forcibly reclaimed by the scheduler until voluntarily released; and circular wait, forming a closed directed cycle in the wait-for graph. Consequently, kernel architects mitigate deadlock hazards through four primary paradigms: static prevention by structurally invalidating at least one Coffman condition at design time; dynamic avoidance utilizing Dijkstra's Banker's Algorithm to evaluate safe-state execution sequences prior to granting allocation requests; periodic detection followed by process termination or resource rollback; or the pragmatic Ostrich Algorithm, which ignores improbable deadlocks when the amortized overhead of continuous cycle detection outweighs the cost of rare manual intervention.`,
    precomputed: {
      title: 'Operating System Deadlocks & Coffman Conditions',
      source: 'sample',
      originalWordCount: 229,
      chunks: [
        {
          id: 'chunk-1',
          index: 1,
          title: 'What a Deadlock Actually Is',
          takeaway:
            'A deadlock happens when two or more programs freeze permanently because each is waiting for something held by the other.',
          body: 'In a multitasking system, programs often need to share files, memory, or hardware. A deadlock occurs when a group of concurrent processes stall forever because every process in the group is waiting on another member. Unlike livelock, where programs stay busy retrying without finishing, deadlocked programs sit completely frozen in a waiting queue.',
          estimatedSeconds: 32,
          jargon: [
            {
              term: 'concurrent processes',
              definition: 'Multiple programs or tasks making progress during overlapping time periods.',
              analogy: 'Like two chefs sharing one small kitchen at the same time.',
            },
            {
              term: 'livelock',
              definition: 'A stall where programs keep reacting and changing state, yet neither can finish.',
              analogy: 'Two people stepping left and right in a hallway, blocking each other.',
            },
            {
              term: 'waiting queue',
              definition: 'A line where paused programs sit until the resource they need becomes free.',
            },
          ],
          check: {
            question: 'How does a deadlock differ from a livelock?',
            options: [
              'Deadlocked processes stay frozen while waiting; livelocked processes keep changing state without progressing.',
              'Deadlocks resolve automatically after a few milliseconds; livelocks require rebooting.',
              'Livelocks only happen on single-core CPUs, while deadlocks require GPUs.',
              'Deadlocked processes release all memory immediately before pausing.',
            ],
            correctIndex: 0,
            explanation:
              'In a deadlock, waiting processes are completely suspended; in a livelock, they actively keep retrying without getting anywhere.',
          },
        },
        {
          id: 'chunk-2',
          index: 2,
          title: 'Locking & Holding Resources',
          takeaway:
            'Two of the four deadlock rules require exclusive locks and holding onto resources while asking for more.',
          body: 'Computer scientist Edward Coffman proved that four conditions must happen at the exact same time for a deadlock to occur. First is mutual exclusion, meaning at least one resource can only be used by one program at a time. Second is hold-and-wait, where a process keeps the resource it already owns while requesting extra resources held by others.',
          estimatedSeconds: 34,
          jargon: [
            {
              term: 'mutual exclusion',
              definition: 'A rule that allows only one process to use a specific resource at any moment.',
              analogy: 'Only one person can write to the same document line at once without scrambling it.',
            },
            {
              term: 'hold-and-wait',
              definition: 'A state where a task refuses to drop what it already has while asking for something new.',
            },
          ],
          check: {
            question: 'What does "hold-and-wait" describe in an operating system?',
            options: [
              'A process pauses all hardware interrupts before booting.',
              'A process keeps at least one allocated resource while requesting another held elsewhere.',
              'The CPU temporarily stores unused variables in swap memory.',
              'Multiple users share read-only access to the same file.',
            ],
            correctIndex: 1,
            explanation:
              'Hold-and-wait occurs when a program clings to its current resources while waiting in line for additional ones.',
          },
        },
        {
          id: 'chunk-3',
          index: 3,
          title: 'No Forced Taking & Closed Loops',
          takeaway:
            'Deadlocks lock in place when the system cannot take resources back and the waiting forms a closed circle.',
          body: 'The third condition is no preemption, which means the scheduler cannot forcefully snatch a resource away until the owner finishes and lets go. The fourth condition is circular wait, forming a closed loop in the wait-for graph where Process A waits on B, and B waits back on A. Break even one of these four rules, and a deadlock becomes impossible.',
          estimatedSeconds: 35,
          jargon: [
            {
              term: 'no preemption',
              definition: 'A policy blocking the operating system from forcibly taking back a resource mid-task.',
            },
            {
              term: 'scheduler',
              definition: 'The core OS coordinator that decides which program runs and gets resources next.',
            },
            {
              term: 'circular wait',
              definition: 'A closed chain where every waiting process depends on the next one in a loop.',
              analogy: 'Four cars at a four-way stop, each waiting for the car on its right to go first.',
            },
            {
              term: 'wait-for graph',
              definition: 'A diagram showing arrows from each waiting process to the process holding what it needs.',
            },
          ],
          check: {
            question: 'What happens if an operating system breaks just one of the four Coffman conditions?',
            options: [
              'The deadlock becomes twice as slow to resolve.',
              'A deadlock cannot occur under that setup.',
              'Processes automatically switch to single-threaded execution.',
              'The circular wait converts into a hardware interrupt.',
            ],
            correctIndex: 1,
            explanation:
              'All four Coffman conditions are required simultaneously—eliminating even one prevents deadlocks completely.',
          },
        },
        {
          id: 'chunk-4',
          index: 4,
          title: 'Prevention vs. Smart Avoidance',
          takeaway:
            'Systems either forbid one of the four rules upfront or inspect every request to stay in a safe state.',
          body: 'Engineers handle deadlocks using two proactive strategies. Static prevention designs rules that make one Coffman condition impossible, such as forcing programs to request all resources at once. Dynamic avoidance uses tools like the Banker’s Algorithm to check whether granting a request still leaves a safe-state path for everyone to finish.',
          estimatedSeconds: 33,
          jargon: [
            {
              term: 'Static prevention',
              definition: 'Structuring software rules ahead of time so deadlock conditions can never line up.',
            },
            {
              term: 'Banker’s Algorithm',
              definition: 'A safety test that simulates resource lending before approving a request, like a cautious bank.',
            },
            {
              term: 'safe-state',
              definition: 'A system condition where at least one order exists for all programs to finish without stalling.',
            },
          ],
          check: {
            question: 'What is the goal of the Banker’s Algorithm in dynamic avoidance?',
            options: [
              'To compress memory pages when RAM is full.',
              'To verify that granting a resource still leaves a safe sequence for all tasks to complete.',
              'To randomly terminate idle background processes.',
              'To encrypt inter-process communication pipes.',
            ],
            correctIndex: 1,
            explanation:
              'Like a careful lender, the Banker’s Algorithm checks if approving a request still guarantees everyone can finish safely.',
          },
        },
        {
          id: 'chunk-5',
          index: 5,
          title: 'Detection or Ignoring Rare Stalls',
          takeaway:
            'When prevention is too costly, systems either detect and undo deadlocks later—or accept rare freezes.',
          body: 'Other systems allow deadlocks to happen and clean them up afterward using periodic detection and resource rollback. Finally, many everyday operating systems use the Ostrich Algorithm: ignoring rare deadlocks altogether. Checking for loops constantly can slow down normal work more than an occasional manual restart.',
          estimatedSeconds: 30,
          jargon: [
            {
              term: 'resource rollback',
              definition: 'Rewinding a stalled program to an earlier checkpoint and freeing its locks.',
            },
            {
              term: 'Ostrich Algorithm',
              definition: 'Intentionally ignoring an extremely rare problem because fixing it costs too much speed.',
              analogy: 'Not wearing a heavy helmet indoors because ceiling collapses are almost unheard of.',
            },
          ],
          check: {
            question: 'Why do many general-purpose OS kernels use the Ostrich Algorithm?',
            options: [
              'Continuous deadlock checking can cost more performance than rare manual restarts.',
              'It guarantees zero deadlocks on multi-core processors.',
              'It automatically converts deadlocks into faster threads.',
              'Hardware manufacturers require it for USB drivers.',
            ],
            correctIndex: 0,
            explanation:
              'If constant cycle detection slows down every program, ignoring rare deadlocks can be the most practical engineering trade-off.',
          },
        },
      ],
    },
  },
  {
    id: 'cellular-respiration',
    label: 'Cellular Respiration',
    course: 'BIO 104 · Cell Biology',
    rawText: `Aerobic cellular respiration comprises an orchestrated sequence of catabolic redox reactions through which eukaryotic cells harvest chemical energy from glucose by synthesizing adenosine triphosphate (ATP). The pathway initiates within the cytosol via glycolysis, an anaerobic ten-step enzymatic cascade that cleaves each six-carbon glucose molecule into two three-carbon pyruvate molecules while yielding a modest net gain of two ATP and two reduced nicotinamide adenine dinucleotide (NADH) electron carriers. Following active transport across the outer and inner mitochondrial membranes, pyruvate undergoes oxidative decarboxylation to form acetyl-CoA, which enters the citric acid cycle (Krebs cycle) inside the mitochondrial matrix. Across successive cyclic oxidations, acetyl-CoA carbon atoms are completely liberated as carbon dioxide while generating additional NADH and flavin adenine dinucleotide (FADH2) coenzymes. Ultimately, these high-energy electron donors drive the mitochondrial electron transport chain embedded within the cristae, establishing an electrochemical proton gradient—the proton-motive force—across the inner membrane that powers ATP synthase via chemiosmosis to produce the vast majority of cellular ATP, with molecular oxygen serving as the terminal electron acceptor.`,
    precomputed: {
      title: 'Aerobic Cellular Respiration & ATP Synthesis',
      source: 'sample',
      originalWordCount: 168,
      chunks: [
        {
          id: 'chunk-1',
          index: 1,
          title: 'Glycolysis Splits Glucose in the Cytosol',
          takeaway:
            'Cells start breaking down sugar in the cell fluid without needing oxygen, making a small burst of energy.',
          body: 'Cells turn food into usable fuel called adenosine triphosphate (ATP) through aerobic cellular respiration. Step one is glycolysis, which happens inside the liquid cytosol of the cell and needs no oxygen. Enzymes split one six-carbon glucose molecule into two smaller pyruvate pieces, giving a net gain of two ATP and two NADH carrier molecules.',
          estimatedSeconds: 32,
          jargon: [
            {
              term: 'adenosine triphosphate (ATP)',
              definition: 'The main rechargeable energy currency cells spend to power everyday work.',
            },
            {
              term: 'glycolysis',
              definition: 'The opening 10-step sugar-splitting pathway that works even without oxygen.',
            },
            {
              term: 'cytosol',
              definition: 'The gel-like fluid filling the inside of a cell outside its organelles.',
            },
            {
              term: 'pyruvate',
              definition: 'The three-carbon molecule left over after glucose is split in half.',
            },
          ],
          check: {
            question: 'Where does glycolysis take place, and does it require oxygen?',
            options: [
              'Inside the nucleus, requiring high oxygen.',
              'In the cytosol, and it works without oxygen.',
              'Across the outer cell wall using sunlight.',
              'Inside the inner mitochondrial cristae only.',
            ],
            correctIndex: 1,
            explanation:
              'Glycolysis takes place in the cell cytosol and is an anaerobic process, meaning it runs without oxygen.',
          },
        },
        {
          id: 'chunk-2',
          index: 2,
          title: 'The Citric Acid Cycle Loads Electron Carriers',
          takeaway:
            'Inside the mitochondria, leftover sugar fragments are stripped down to load up energy-carrying helpers.',
          body: 'Next, pyruvate moves into the mitochondria and converts into acetyl-CoA inside the central mitochondrial matrix. There, the citric acid cycle breaks down the remaining carbon bonds and releases carbon dioxide as waste. Its main job is loading up high-energy electron carriers called NADH and FADH2 for the final stage.',
          estimatedSeconds: 30,
          jargon: [
            {
              term: 'mitochondrial matrix',
              definition: 'The innermost chamber of a mitochondrion where key metabolic enzymes sit.',
            },
            {
              term: 'citric acid cycle',
              definition: 'A repeating loop of chemical reactions that extracts electrons from fuel molecules.',
            },
            {
              term: 'NADH',
              definition: 'A rechargeable shuttle molecule that carries high-energy electrons to the final ATP factory.',
            },
          ],
          check: {
            question: 'What is the primary output of the citric acid cycle for the final stage?',
            options: [
              'Pure glucose stored for winter.',
              'Loaded electron carriers (NADH and FADH2) plus carbon dioxide waste.',
              'Chlorophyll pigments for capturing light.',
              'Solid protein chains for cell membranes.',
            ],
            correctIndex: 1,
            explanation:
              'The citric acid cycle releases CO2 and packs electrons onto NADH and FADH2 to power the final ATP stage.',
          },
        },
        {
          id: 'chunk-3',
          index: 3,
          title: 'Chemiosmosis Powers the Main ATP Payoff',
          takeaway:
            'A proton gradient acts like water behind a dam, spinning ATP synthase to generate most of the cell’s energy.',
          body: 'In the final stage, NADH and FADH2 drop their electrons into the electron transport chain along the inner folded cristae. That flow pumps protons across the membrane, building a strong proton-motive force. As protons rush back through ATP synthase via chemiosmosis, the enzyme spins out most of the cell’s ATP while oxygen catches the spent electrons.',
          estimatedSeconds: 34,
          jargon: [
            {
              term: 'electron transport chain',
              definition: 'A protein relay line that passes electrons down step-by-step to pump protons.',
            },
            {
              term: 'proton-motive force',
              definition: 'Stored pressure built up by crowding protons onto one side of a membrane.',
              analogy: 'Like water held high behind a hydroelectric dam waiting to rush through turbines.',
            },
            {
              term: 'chemiosmosis',
              definition: 'Using protons flowing back across a membrane to drive ATP production.',
            },
          ],
          check: {
            question: 'What role does molecular oxygen play at the end of the electron transport chain?',
            options: [
              'It splits glucose in the cytosol.',
              'It acts as the final electron acceptor so the chain keeps flowing.',
              'It blocks protons from entering ATP synthase.',
              'It converts carbon dioxide back into pyruvate.',
            ],
            correctIndex: 1,
            explanation:
              'Oxygen catches the spent electrons at the end of the chain—without it, electron flow and major ATP synthesis back up and stop.',
          },
        },
      ],
    },
  },
];
