import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
} from 'react-native';
import { doc, getDoc, setDoc, updateDoc } from 'firebase/firestore';
import { db, auth } from '../firebase/firebaseConfig';
import { onAuthStateChanged } from 'firebase/auth';

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ-:\'. '.split('');
const MAX_ATTEMPTS = 5;
const GHIBLI_API = 'https://ghibliapi.vercel.app/films/';

export default function JuegoGhibli() {
  const [filmTitle, setFilmTitle]     = useState('');
  const [filmImage, setFilmImage]     = useState('');
  const [filmYear, setFilmYear]       = useState('');
  const [filmDirector, setFilmDirector] = useState('');
  const [guessedLetters, setGuessedLetters] = useState([]);
  const [wrongGuesses, setWrongGuesses]     = useState(0);
  const [gameOver, setGameOver]   = useState(false);
  const [gameWon, setGameWon]     = useState(false);
  const [loading, setLoading]     = useState(true);
  const [userWin, setUserWin]     = useState(0);
  const [userLose, setUserLose]   = useState(0);
  const [uid, setUid]             = useState(null);

  // ── Auth listener ──────────────────────────────────────────
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) setUid(user.uid);
    });
    return unsubscribe;
  }, []);

  // ── Traer datos del usuario ────────────────────────────────
  useEffect(() => {
    if (!uid) return;
    const traerDatos = async () => {
      const docRef  = doc(db, 'usuarios', uid);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        const data = docSnap.data();
        setUserWin(data.ganados  || 0);
        setUserLose(data.perdidos || 0);
      } else {
        await setDoc(docRef, { ganados: 0, perdidos: 0 });
        setUserWin(0);
        setUserLose(0);
      }
    };
    traerDatos();
  }, [uid]);

  // ── Guardar resultado en Firestore ─────────────────────────
  const guardarResultado = async (acierto) => {
    if (!uid) return;
    const fecha = new Date().toISOString();
    const resultado = {
      uid,
      pelicula: filmTitle,
      aciertos: acierto ? 1 : 0,
      errores:  acierto ? 0 : 1,
      fecha,
    };
    try {
      await setDoc(doc(db, 'resultados', `${uid}_${fecha}`), resultado);
      const docRef = doc(db, 'usuarios', uid);
      await updateDoc(docRef, {
        ganados:  acierto  ? userWin  + 1 : userWin,
        perdidos: !acierto ? userLose + 1 : userLose,
      });
    } catch (e) {
      console.error('Error al guardar resultado:', e);
    }
  };

  // ── Obtener película aleatoria de Ghibli ───────────────────
  const getRandomFilm = async () => {
    setLoading(true);
    try {
      const response = await fetch(GHIBLI_API);
      const films    = await response.json();
      const film     = films[Math.floor(Math.random() * films.length)];

      setFilmTitle(film.title.toUpperCase());
      setFilmImage(film.image);
      setFilmYear(film.release_date);
      setFilmDirector(film.director);
      setLoading(false);
    } catch (err) {
      console.error('Error al obtener la película:', err);
    }
  };

  useEffect(() => {
    getRandomFilm();
  }, []);

  // ── Manejar letra presionada ───────────────────────────────
  const handleLetterClick = async (letter) => {
    if (guessedLetters.includes(letter) || gameOver || gameWon) return;

    const updatedGuessed = [...guessedLetters, letter];
    setGuessedLetters(updatedGuessed);

    if (!filmTitle.includes(letter)) {
      const newWrong = wrongGuesses + 1;
      setWrongGuesses(newWrong);
      if (newWrong >= MAX_ATTEMPTS) {
        setGameOver(true);
        setUserLose(userLose + 1);
        await guardarResultado(false);
      }
    } else {
      const allCorrect = filmTitle
        .split('')
        .every((l) => updatedGuessed.includes(l));
      if (allCorrect) {
        setGameWon(true);
        setUserWin(userWin + 1);
        await guardarResultado(true);
      }
    }
  };

  // ── Renderizar título oculto ───────────────────────────────
  const renderWord = () =>
    filmTitle.split('').map((letter, index) => (
      <Text key={index} style={styles.letter}>
        {guessedLetters.includes(letter) || gameOver || gameWon
          ? letter
          : letter === ' ' ? ' ' : '_'}
      </Text>
    ));

  // ── Reiniciar juego ────────────────────────────────────────
  const restartGame = () => {
    setGuessedLetters([]);
    setWrongGuesses(0);
    setGameOver(false);
    setGameWon(false);
    setFilmTitle('');
    setFilmImage('');
    setFilmYear('');
    setFilmDirector('');
    getRandomFilm();
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>🎬 Adivina la Película de Ghibli</Text>
      <Text style={styles.stats}>
        Ganados: {userWin} | Perdidos: {userLose}
      </Text>

      {loading ? (
        <ActivityIndicator size="large" color="#4a90d9" />
      ) : (
        <>
          {/* Poster de la película (oculto hasta ganar/perder) */}
          {(gameOver || gameWon) && (
            <Image source={{ uri: filmImage }} style={styles.image} />
          )}

          {/* Imagen de pista: silueta/logo Ghibli mientras se juega */}
          {!gameOver && !gameWon && (
            <View style={styles.imagePlaceholder}>
              <Text style={styles.placeholderText}>🌿</Text>
              <Text style={styles.hintText}>
                Director: {gameWon || gameOver ? filmDirector : '???'}
              </Text>
              <Text style={styles.hintText}>
                Año: {filmYear}
              </Text>
            </View>
          )}

          {/* Título con letras */}
          <View style={styles.wordContainer}>{renderWord()}</View>

          {/* Teclado */}
          <View style={styles.keyboard}>
            {ALPHABET.map((letter) => (
              <TouchableOpacity
                key={letter}
                onPress={() => handleLetterClick(letter)}
                disabled={
                  guessedLetters.includes(letter) || gameOver || gameWon
                }
                style={[
                  styles.key,
                  guessedLetters.includes(letter) &&
                    (filmTitle.includes(letter)
                      ? styles.keyCorrect
                      : styles.keyWrong),
                ]}
              >
                <Text style={styles.keyText}>{letter}</Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Intentos */}
          <Text style={styles.attempts}>
            Fallos: {wrongGuesses} / {MAX_ATTEMPTS}
          </Text>

          {/* Resultado */}
          {gameOver && (
            <>
              <Text style={styles.lost}>
                💀 ¡Perdiste! Era: {filmTitle}
              </Text>
              <Text style={styles.infoText}>
                Director: {filmDirector} ({filmYear})
              </Text>
            </>
          )}
          {gameWon && (
            <>
              <Text style={styles.won}>🎉 ¡Ganaste!</Text>
              <Text style={styles.infoText}>
                {filmTitle} — {filmDirector} ({filmYear})
              </Text>
            </>
          )}

          {/* Botón reiniciar */}
          {(gameOver || gameWon) && (
            <TouchableOpacity style={styles.button} onPress={restartGame}>
              <Text style={styles.buttonText}>Jugar otra vez</Text>
            </TouchableOpacity>
          )}
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    alignItems: 'center',
    backgroundColor: '#f0f4f8',
    flexGrow: 1,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 8,
    color: '#1a1a2e',
  },
  stats: {
    marginBottom: 12,
    fontSize: 15,
    color: '#444',
  },
  image: {
    width: 200,
    height: 280,
    resizeMode: 'cover',
    borderRadius: 10,
    marginVertical: 10,
  },
  imagePlaceholder: {
    width: 200,
    height: 180,
    backgroundColor: '#d0e8d0',
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 10,
  },
  placeholderText: {
    fontSize: 60,
  },
  hintText: {
    fontSize: 13,
    color: '#555',
    marginTop: 4,
  },
  wordContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    marginBottom: 20,
    marginTop: 10,
  },
  letter: {
    fontSize: 26,
    marginHorizontal: 3,
    color: '#1a1a2e',
    fontWeight: 'bold',
  },
  keyboard: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    marginBottom: 16,
  },
  key: {
    backgroundColor: '#dde6f0',
    padding: 10,
    margin: 3,
    borderRadius: 6,
    width: 38,
    alignItems: 'center',
  },
  keyCorrect: {
    backgroundColor: '#6abf69',
  },
  keyWrong: {
    backgroundColor: '#e57373',
  },
  keyText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#222',
  },
  attempts: {
    fontSize: 15,
    marginBottom: 8,
    color: '#555',
  },
  lost: {
    color: '#c0392b',
    fontSize: 17,
    fontWeight: 'bold',
    marginTop: 8,
  },
  won: {
    color: '#27ae60',
    fontSize: 17,
    fontWeight: 'bold',
    marginTop: 8,
  },
  infoText: {
    fontSize: 13,
    color: '#555',
    marginTop: 4,
    textAlign: 'center',
  },
  button: {
    marginTop: 14,
    paddingVertical: 12,
    paddingHorizontal: 30,
    backgroundColor: '#4a90d9',
    borderRadius: 8,
  },
  buttonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 15,
  },
});