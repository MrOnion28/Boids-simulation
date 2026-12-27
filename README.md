# Boids simulation
This is a game which simulates the movement of boids("bird-oid objects"). A boid is a simulated agent in an artificial life algorithm to model flocking, schooling, and other coordinated group motion. In this simulation each boid reacts only to nearby neighbours using 3 steering rules: separation(steer away from close neighbours to avoid crowding or collisions), alignment(match the heading and velocity of nearby boids) and cohesion(steer toward the average position (centre of mass) of nearby boids). This helps produce realisitic group patterns. The code also includes predators so another things that changes boid behaviour is the existence of a predator as they steer away from this. The predators (shown in red) combat this by trying targeting one boid and moving to its future position to increase the chance of catching it. The boids come in three species (yellow,green and light blue) and each come with their own characteristics including different top speeds, and different multipliers for separation, cohesion, alignment and fear of predators. The boids also reproduce and their children have mutated genes of their parents and are of the same species. There is also a limit on how many boids can exist at once. Also left-clicking brings nearby boids together and right-clicking does the opposite.
# Playing the game
Playing the game is very simple: just click the link below!

Press 1 to spawn one yellow boid, 2 to spawn a light blue one and 3 to spawn a green one (nothing happends if boid limit is reaches)

Adjust the sliders to see how each one affects simulation behaviour and press reset sliders to reset them to their starting position

[Play demo here](https://lucky-dango-1077ac.netlify.app)

<img width="950" height="488" alt="image" src="https://github.com/user-attachments/assets/0900e76d-4b33-46f6-a3e1-2b9aa1c14da2" />

# AI use
AI was used to help me code my project however it was mainly used to guide me through the steps of how to build a boids simulator not to generate code.
