var boids_num = 200
let predators = []
let boids = []
var predators_num = 5
var separation_strength = 0.06
var alignment_strength = 0.04
var cohesion_strength = 0.0015
let separation_slider = document.getElementById("sep")
let align_slider = document.getElementById("align")
let cohesion_slider = document.getElementById("cohesion")
let sep_output = document.getElementById("sep_output")
let align_output = document.getElementById("align_output")
let cohesion_output = document.getElementById("cohesion_output")
let species = [
    {colour: "yellow",r:255,g:255,b:0,speed: 3.5,separation: 1.2,alignment: 0.8,cohesion: 0.5,fear: 1.5},
    {colour: "blue",r:0,g:150,b:255,speed: 2,separation: 0.8,alignment: 1.5,cohesion: 1.8,fear: 1},
    {colour: "green",r:0,g:255,b:0,speed: 3,separation: 1,alignment: 1,cohesion: 1,fear: 1.2}]
var y = 0
var b = 0 
var g = 0
var fear_mult = 0.07
var cellSize = 60
let grid = {}
var max_boids = 500
let babies = []
function setup(){
    createCanvas(1260,480)
    document.oncontextmenu=()=> false
    for (let x = 0; x < boids_num; x++) {
        let type = floor(random(species.length))
        boids.push(new Boid(type))
    }
    for (let x = 0;x<predators_num;x++){
        predators.push(new Predator())
    }
}

function draw() {
    background(20, 100, 180)
    for (let x = boids.length - 1; x >= 0; x--) {
        let boid = boids[x]
        boid.age++
        let speed = sqrt(boid.vx ** 2 + boid.vy ** 2)
        boid.energy -= 0.005 + speed * speed * 0.001
        if (boid.energy <= 0) {
            boids.splice(x, 1)
        }
    }
    buildGrid()
    for (let x = 0; x < boids.length; x++) {
        let boid = boids[x]

        reproduceBoid(boid)
        moveBoid(boid)
        drawBoid(boid)
    }
    for (let x = 0;x<predators.length;x++) {
        movePredator(predators[x])
        drawPredator(predators[x])
    } 
    for (let x = 0;x<babies.length;x++){
        boids.push(babies[x])
    }
    babies = []
    y = 0
    b = 0
    g = 0
    for (let x = 0;x<boids.length;x++) {
        let boid = boids[x]
        if (boid.type == 0) {
            y++
        } else if (boid.type == 1) {
            b++
        } else {
            g++
        }
    }
    document.getElementById("info").innerHTML = "Yellow: " + y + " Light Blue: " + b + " Green: " + g
}

function Boid(type,genes) {
    this.x = random(width)
    this.y = random(height)
    this.vx = random(-2, 2)
    this.vy = random(-2, 2)
    this.type = type
    if (genes == null){
        this.genes = {speed: species[type].speed,separation: species[type].separation,alignment: species[type].alignment,
                      cohesion: species[type].cohesion,fear: species[type].fear}
    } else {
        this.genes = genes
    }
    this.top_speed = this.genes.speed
    this.energy = 100
    this.age = 0
    this.w = 6
    this.h = 6
    this.last_reproduction = frameCount
}
function Predator(){
    this.x = random(width)
    this.y = random(height)
    this.vx = random(-1, 1)
    this.vy = random(-1, 1)
    this.top_speed = 3
    this.w = 6
    this.h = 6
    this.target = null
}
function moveBoid(boid) {
    let old_vx = boid.vx
    let old_vy = boid.vy
    updateBoid(boid)
    let change_x = boid.vx - old_vx
    let change_y = boid.vy - old_vy
    let change = sqrt(change_x ** 2 + change_y ** 2)
    let max_turn = 0.08
    if (change > max_turn) {
        change_x = change_x / change * max_turn
        change_y = change_y / change * max_turn
    }
    boid.vx = old_vx + change_x
    boid.vy = old_vy + change_y
    let speed = sqrt(boid.vx ** 2 + boid.vy ** 2)
    if (speed > boid.top_speed) {
        boid.vx = boid.vx / speed * boid.top_speed
        boid.vy = boid.vy / speed * boid.top_speed
    }
    boid.x = (boid.x + width + boid.vx) % width
    boid.y = (boid.y + height + boid.vy) % height
}
function drawBoid(boid) {
    push()
    translate(boid.x, boid.y)
    rotate(atan2(boid.vy, boid.vx))
    fill(species[boid.type].r,species[boid.type].g,species[boid.type].b)
    noStroke()
    triangle(2, 0,-5, -4,-5, 4)
    pop()
}
function updateBoid(boid){
    let characteristics = boid.genes
    let avg_vx = 0
    let avg_vy = 0
    let num_vxy = 0
    let avg_x = 0
    let avg_y = 0
    let num_xy = 0
let nearby = getNearbyBoids(boid)
    for (let x = 0; x < nearby.length; x++) {
        let boid2 = nearby[x]
        if (boid2 == boid){
            continue
        }
        let cx = wrapDifference(boid.x, boid2.x, width)
        let cy = wrapDifference(boid.y, boid2.y, height)
        let distance = sqrt(cx ** 2 + cy ** 2)
        if (distance<25 && distance>0){
            let separation_mult = characteristics.separation
            if (boid.type != boid2.type) {
                separation_mult *= 2
            }
            let strength = (25 - distance) / 25
            boid.vx += cx / distance * separation_strength * separation_mult * strength
            boid.vy += cy / distance * separation_strength * separation_mult * strength
        }
        if (distance < 50 && boid.type == boid2.type) {
            num_vxy++
            avg_vx += boid2.vx
            avg_vy += boid2.vy

            num_xy++
            avg_x -= cx
            avg_y -= cy
        }
    }
    if (num_vxy >0){
        boid.vx += (avg_vx / num_vxy - boid.vx) * alignment_strength * characteristics.alignment
        boid.vy += (avg_vy / num_vxy - boid.vy) * alignment_strength * characteristics.alignment
    }
    if (num_xy>0){
        boid.vx += (avg_x / num_xy) * cohesion_strength * characteristics.cohesion
        boid.vy += (avg_y / num_xy) * cohesion_strength * characteristics.cohesion
    }

    let distance = dist(boid.x, boid.y, mouseX, mouseY)
    if (mouseIsPressed && distance < 100 && distance > 0) {
        let strength = (100 - distance) / 100
        let direction = mouseButton == RIGHT ? -1 : 1
        boid.vx += (mouseX - boid.x) / distance * strength * 0.2 * direction
        boid.vy += (mouseY - boid.y) / distance * strength * 0.2 * direction
    }
    let safe = true
    for (let x = 0; x < predators.length; x++) {
        let predator = predators[x]
        let cx = wrapDifference(boid.x, predator.x, width)
        let cy = wrapDifference(boid.y, predator.y, height)
        let distance = sqrt(cx * cx + cy * cy)
        if (distance < 100 && distance > 0) {
            let strength = (100 - distance) / 100
            boid.vx += cx / distance * strength * fear_mult * characteristics.fear
            boid.vy += cy / distance * strength * fear_mult * characteristics.fear
        } 
        if (distance < 300) {
            safe = false
        }
    }
    if (safe){
        boid.energy = min(100,boid.energy + 0.02)
    }
}
function updatePredator(predator) {
    let nearest = predator.target
    if (nearest == null || !boids.includes(nearest)) {
        let nearest_dist = Infinity
        for (let x = 0;x<boids.length;x++) {
            let boid = boids[x]
            let cx = wrapDifference(predator.x, boid.x, width)
            let cy = wrapDifference(predator.y, boid.y, height)
            let distance = sqrt(cx * cx + cy * cy)
            if (distance < nearest_dist) {
                nearest = boid
                nearest_dist = distance
            }
        }
        predator.target = nearest
    }
    if (nearest == null) {
        predator.vx = 0
        predator.vy = 0
        return
    }
    let dx = wrapDifference(predator.x, nearest.x, width)
    let dy = wrapDifference(predator.y, nearest.y, height)
    let nearest_dist = sqrt(dx ** 2 + dy ** 2)
    let prediction_time = constrain(nearest_dist / predator.top_speed,0,20)
    let future_x = (nearest.x + nearest.vx * prediction_time + width) % width
    let future_y = (nearest.y + nearest.vy * prediction_time + height) % height

    let cx = wrapDifference(future_x, predator.x, width)
    let cy = wrapDifference(future_y, predator.y, height)

    let distance = sqrt(cx ** 2 + cy ** 2)
    if (distance > 0) {
        let tvx = cx / distance * predator.top_speed
        let tvy = cy / distance * predator.top_speed
        predator.vx += (tvx - predator.vx) * 0.03
        predator.vy += (tvy - predator.vy) * 0.03
    }
    let speed = sqrt(predator.vx ** 2 + predator.vy ** 2)
    if (speed > predator.top_speed) {
        predator.vx = predator.vx / speed * predator.top_speed
        predator.vy = predator.vy / speed * predator.top_speed
    }  
}
function movePredator(predator) {
    updatePredator(predator)
    predator.x = (predator.x + width + predator.vx) % width
    predator.y = (predator.y + height + predator.vy) % height
    for (let x = boids.length - 1; x >= 0; x--) {
        let cx = wrapDifference(predator.x, boids[x].x, width)
        let cy = wrapDifference(predator.y, boids[x].y, height)
        let distance = sqrt(cx ** 2 + cy ** 2)
        if (distance < 5) {
            boids.splice(x, 1)
            break
        }
    }
}

function wrapDifference(a, b, size) {
    let difference = a - b
    if (difference > size / 2) {
        difference -= size
    }
    if (difference < -size / 2) {
        difference += size
    }
    return difference
}
separation_slider.oninput = function() {
    separation_strength = Number(this.value)
    sep_output.textContent = this.value
}
align_slider.oninput = function() {
    alignment_strength = Number(this.value)
    align_output.textContent = this.value
}
cohesion_slider.oninput = function() {
    cohesion_strength = Number(this.value)
    cohesion_output.textContent = this.value
}
function drawPredator(predator){
    push()
    translate(predator.x, predator.y)
    rotate(atan2(predator.vy, predator.vx))
    fill(255,0,0)
    noStroke()
    triangle(10, 0,-7.5, -6,-7.5, 6)
    pop()
}

function resetSliders() {
  document.querySelectorAll('input[type="range"]').forEach((slider) => {
    slider.value = slider.dataset.default ?? slider.defaultValue
    slider.dispatchEvent(new Event('input', { bubbles: true }))
    slider.dispatchEvent(new Event('change', { bubbles: true }))})
}
function keyPressed() {
    if (boids.length >= max_boids) {
        return
    }
    if (key == "1") {
        boids.push(new Boid(0))
    }
    if (key == "2") {
        boids.push(new Boid(1))
    }
    if (key == "3") {
        boids.push(new Boid(2))
    }
}
function mutateGenes(genes) {
    let new_genes = {speed: constrain(genes.speed + random(-0.1, 0.1),1,5),
        separation: constrain(genes.separation + random(-0.1, 0.1),0.2,3),
        alignment: constrain(genes.alignment + random(-0.1, 0.1),0.2,3),
        cohesion: constrain(genes.cohesion + random(-0.1, 0.1),0.2,3),
        fear: constrain(genes.fear + random(-0.1, 0.1),0.2,3)
    }
    return new_genes
}
function reproduceBoid(boid) {
    if (boid.energy >= 90 && frameCount - boid.last_reproduction >= 600 && boids.length + babies.length < max_boids) {
        boid.energy -= 60
        boid.last_reproduction = frameCount
        let baby = new Boid(boid.type,mutateGenes(boid.genes))
        baby.x = (boid.x + random(-10, 10) + width) % width
        baby.y = (boid.y + random(-10, 10) + height) % height
        babies.push(baby)
    }
}
function buildGrid() {
    grid = {}
    for (let x = 0;x<boids.length;x++) {
        let boid = boids[x]
        let gx = floor(boid.x / cellSize)
        let gy = floor(boid.y / cellSize)
        let key = gx + "," + gy
        if (!grid[key]) {
            grid[key] = []
        }
        grid[key].push(boid)
    }
}
function getNearbyBoids(boid) {
    let nearby = []
    let cols = ceil(width / cellSize)
    let rows = ceil(height / cellSize)
    let gx = floor(boid.x / cellSize)
    let gy = floor(boid.y / cellSize)
    for (let cx = -1; cx <= 1; cx++) {
        for (let cy = -1; cy <= 1; cy++) {
            let x = (gx + cx + cols) % cols
            let y = (gy + cy + rows) % rows
            let key = x + "," + y
            if (grid[key]) {
                nearby.push(...grid[key])
            }
        }
    }
    return nearby
}