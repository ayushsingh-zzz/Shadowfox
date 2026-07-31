/*========== SEASON STATS COUNTER ==========*/

const stats = [
    { id: "matches", target: 290 },
    { id: "wins", target: 145 },
    { id: "winRate", target: 50, suffix: "%" },
    { id: "titles", target: 2 }
];

stats.forEach(stat => {

    let count = 0;

    const element = document.getElementById(stat.id);

    const interval = setInterval(() => {

        count++;

        element.textContent = count + (stat.suffix || "");

        if(count >= stat.target){
            clearInterval(interval);
        }

    },25);

});

// ================= SQUAD SEARCH =================

const searchInput = document.getElementById("searchPlayer");
const playerCards = document.querySelectorAll(".player-card");

searchInput.addEventListener("keyup", () => {
    const searchValue = searchInput.value.toLowerCase();

    playerCards.forEach(card => {
        const playerName = card.querySelector("h3").textContent.toLowerCase();

        if (playerName.includes(searchValue)) {
            card.style.display = "block";
        } else {
            card.style.display = "none";
        }
    });
});

// ================= FILTER BUTTONS =================

const filterButtons = document.querySelectorAll(".filter-buttons button");

filterButtons.forEach(button => {
    button.addEventListener("click", () => {

        filterButtons.forEach(btn => btn.classList.remove("active"));
        button.classList.add("active");

        const filter = button.dataset.filter;

        playerCards.forEach(card => {

            if (filter === "all") {
                card.style.display = "block";
            } else if (card.dataset.role === filter) {
                card.style.display = "block";
            } else {
                card.style.display = "none";
            }

        });

    });
});


// ================= Fan Zone =================

function voteHallOfFame() {

    const poll = document.getElementById("hallOfFame");
    const message = document.getElementById("voteMessage");

    if (poll.selectedIndex === 0) {
        message.textContent = "Please select a player!";
        return;
    }

    message.innerHTML = `✅ Thanks for voting for <strong>${poll.value}</strong>!`;
}





