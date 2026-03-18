"use strict";

// ============================================
// CONFIGURACIÓN DE CONCEPTOS
// ============================================
const CONCEPTS = [
	{ id: 1, name: "Data Lake",         keyword: "Data Lake",         image: "css/imgs/datalake.png" },
	{ id: 2, name: "OCR",               keyword: "OCR",               image: "css/imgs/ocr.png" },
	{ id: 3, name: "Gobierno del Dato",  keyword: "Gobierno del Dato", image: "css/imgs/jerarquia.png" },
	{ id: 4, name: "Cloud Computing",    keyword: "Cloud",             image: "css/imgs/CloudComputing.png" },
	{ id: 5, name: "Big Data",           keyword: "Big Data",          image: "css/imgs/bigdata.png" },
	{ id: 6, name: "Machine Learning",   keyword: "Machine Learning",  image: "css/imgs/machinelerning.png" },
	{ id: 7, name: "Data Warehouse",     keyword: "Warehouse",         image: "css/imgs/Warehouse.png" },
	{ id: 8, name: "ETL",               keyword: "ETL",               image: "css/imgs/ETL.png" },
];

// ============================================
// ELEMENTOS DOM
// ============================================
const gameGrid = document.getElementById("game-grid");
const numberOfMoves = document.querySelector(".moves");
const bestScore = document.querySelector(".best--score");
const bestTime = document.querySelector(".best--time");
const timeDisplay = document.querySelector(".time");
const totalTime = document.querySelector(".tot-time");
const totalMoves = document.querySelector(".tot-moves");
const done = document.querySelector(".done");
const again = document.querySelector(".again");
const restartBtn = document.querySelector(".btn-restart");

// ============================================
// ESTADO DEL JUEGO
// ============================================
let activeCard = null;
let numberOfActiveCards = 0;
let solved = 0;
let moves = 0;
let best = -1;
let best_Time = -1;
let intervalId = null;
let elapsedTime = 0;
let lockBoard = false;

// ============================================
// TIMER
// ============================================
const startTimer = () => {
	if (intervalId) clearInterval(intervalId);
	elapsedTime = 0;
	timeDisplay.textContent = elapsedTime;
	intervalId = setInterval(() => {
		elapsedTime++;
		timeDisplay.textContent = elapsedTime;
	}, 1000);
};

// ============================================
// GENERAR TARJETAS
// ============================================
const generateCards = () => {
	// Crear array con 8 tarjetas de imagen y 8 de texto
	const cardData = [];
	CONCEPTS.forEach((concept) => {
		cardData.push({ conceptId: concept.id, type: "image", content: concept.image, name: concept.name });
		cardData.push({ conceptId: concept.id, type: "text", content: concept.keyword, name: concept.name });
	});

	// Barajar
	cardData.sort(() => Math.random() - 0.5);
	cardData.sort(() => Math.random() - 0.5);

	// Limpiar grid
	gameGrid.innerHTML = "";

	// Crear elementos
	cardData.forEach((data) => {
		const card = document.createElement("div");
		card.classList.add("card");
		card.dataset.conceptId = data.conceptId;
		card.dataset.cardType = data.type;

		const cardInner = document.createElement("div");
		cardInner.classList.add("card-inner");

		// Cara trasera (lo que se ve boca abajo)
		const cardBack = document.createElement("div");
		cardBack.classList.add("card-face", "card-back");
		cardBack.innerHTML = `
			<svg viewBox="0 0 80 80" xmlns="http://www.w3.org/2000/svg">
				<rect width="80" height="80" rx="8" fill="#003B7E"/>
				<circle cx="40" cy="35" r="12" fill="none" stroke="#FF8C00" stroke-width="2" opacity="0.6"/>
				<circle cx="40" cy="35" r="6" fill="#FF8C00" opacity="0.4"/>
				<text x="40" y="62" text-anchor="middle" fill="white" font-family="Inter, sans-serif" font-size="7" font-weight="600" opacity="0.7">DATA</text>
			</svg>
		`;

		// Cara frontal (contenido)
		const cardFront = document.createElement("div");
		cardFront.classList.add("card-face", "card-front");

		if (data.type === "image") {
			cardFront.classList.add("card-image");
			const img = document.createElement("img");
			img.src = data.content;
			img.alt = data.name;
			img.draggable = false;
			cardFront.appendChild(img);
		} else {
			cardFront.classList.add("card-text");
			cardFront.innerHTML = `<span>${data.content}</span>`;
		}

		cardInner.appendChild(cardBack);
		cardInner.appendChild(cardFront);
		card.appendChild(cardInner);

		card.addEventListener("click", () => handleCardClick(card));
		gameGrid.appendChild(card);
	});
};

// ============================================
// LÓGICA DE CLICK
// ============================================
const handleCardClick = (card) => {
	if (lockBoard) return;
	if (card.classList.contains("flipped")) return;
	if (card.classList.contains("matched")) return;

	card.classList.add("flipped");
	moves++;
	numberOfActiveCards++;
	numberOfMoves.textContent = moves;

	if (numberOfActiveCards === 1) {
		activeCard = card;
	} else {
		numberOfActiveCards = 0;
		lockBoard = true;

		const id1 = activeCard.dataset.conceptId;
		const id2 = card.dataset.conceptId;
		const type1 = activeCard.dataset.cardType;
		const type2 = card.dataset.cardType;

		// Match: mismo concepto PERO distinto tipo (imagen ↔ texto)
		if (id1 === id2 && type1 !== type2) {
			activeCard.classList.add("matched");
			card.classList.add("matched");
			solved++;
			lockBoard = false;

			if (solved === 8) {
				clearInterval(intervalId);
				if (best === -1 || moves < best) best = moves;
				if (best_Time === -1 || elapsedTime < best_Time) best_Time = elapsedTime;

				totalMoves.textContent = moves;
				totalTime.textContent = elapsedTime;
				setTimeout(() => {
					done.classList.remove("hidden");
				}, 600);
			}
		} else {
			setTimeout(() => {
				card.classList.remove("flipped");
				activeCard.classList.remove("flipped");
				lockBoard = false;
			}, 800);
		}
	}
};

// ============================================
// INICIALIZACIÓN
// ============================================
const init = () => {
	generateCards();
	startTimer();
	numberOfMoves.textContent = "0";
	solved = 0;
	moves = 0;
	numberOfActiveCards = 0;
	activeCard = null;
	lockBoard = false;

	bestScore.textContent = best === -1 ? "-" : best;
	bestTime.textContent = best_Time === -1 ? "-" : best_Time;
	done.classList.add("hidden");
};

restartBtn.addEventListener("click", init);
again.addEventListener("click", init);
init();
