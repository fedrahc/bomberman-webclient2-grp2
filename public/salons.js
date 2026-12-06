const btnCreateRoom = document.getElementById('btnCreateRoom');
const btnJoinRoom = document.getElementById('btnJoinRoom');
const codeInput = document.getElementById('code');

// Créer un salon
btnCreateRoom.addEventListener('click', () => {

    sessionStorage.setItem('roomAction', 'create');

    window.location.href = '/index.html';
});

// Rejoindre un salon
btnJoinRoom.addEventListener('click', () => {

    const code = codeInput.value.trim().toUpperCase();

    if (code.length !== 6) {
        alert('Veuillez entrer un code de 6 caractères.');
        return;
    }

    sessionStorage.setItem('roomAction', 'join');
    sessionStorage.setItem('roomCode', code);

    window.location.href = '/index.html';
});