import type { HarmonyEvent } from '../types';

export const HARMONY_OF_THE_GOSPELS: HarmonyEvent[] = [
  // INTRODUCTIONS & BIRTH
  { id: 'h1', section: 'Introductions & Birth of Jesus', date: 'Pre-existent', event: 'The Preincarnate Word (Christ)', location: 'Eternal', john: '1:1-18' },
  { id: 'h2', section: 'Introductions & Birth of Jesus', date: 'c. 6 BC', event: 'Genealogies of Jesus Christ', location: 'Israel', matthew: '1:1-17', luke: '3:23-38' },
  { id: 'h3', section: 'Introductions & Birth of Jesus', date: '7 BC', event: 'Announcement of Birth of John the Baptist', location: 'Jerusalem (Temple)', luke: '1:5-25', mapPlaceId: 'jerusalem' },
  { id: 'h4', section: 'Introductions & Birth of Jesus', date: '6 BC', event: 'Annunciation to Mary', location: 'Nazareth', luke: '1:26-38', mapPlaceId: 'nazareth' },
  { id: 'h5', section: 'Introductions & Birth of Jesus', date: '5–4 BC', event: 'Birth of Jesus Christ & Visit of Shepherds', location: 'Bethlehem', matthew: '1:18-25', luke: '2:1-20', mapPlaceId: 'bethlehem' },
  { id: 'h6', section: 'Introductions & Birth of Jesus', date: '4 BC', event: 'Presentation at Temple (Simeon & Anna)', location: 'Jerusalem', luke: '2:22-38', mapPlaceId: 'jerusalem' },
  { id: 'h7', section: 'Introductions & Birth of Jesus', date: '4 BC', event: 'Visit of the Magi & Flight to Egypt', location: 'Bethlehem / Egypt', matthew: '2:1-23', mapPlaceId: 'bethlehem' },
  { id: 'h8', section: 'Introductions & Birth of Jesus', date: 'AD 7–8', event: 'Jesus at Age 12 in the Temple', location: 'Jerusalem', luke: '2:41-52', mapPlaceId: 'jerusalem' },

  // BEGINNING OF MINISTRY
  { id: 'h9', section: 'Beginning of Jesus’ Ministry', date: 'AD 26–27', event: 'Ministry of John the Baptist', location: 'Judean Wilderness', matthew: '3:1-12', mark: '1:1-8', luke: '3:1-18', john: '1:19-28' },
  { id: 'h10', section: 'Beginning of Jesus’ Ministry', date: 'AD 27', event: 'Baptism of Jesus', location: 'Jordan River', matthew: '3:13-17', mark: '1:9-11', luke: '3:21-22', john: '1:29-34', mapPlaceId: 'jordan-river' },
  { id: 'h11', section: 'Beginning of Jesus’ Ministry', date: 'AD 27', event: 'Temptation in the Wilderness', location: 'Judean Wilderness', matthew: '4:1-11', mark: '1:12-13', luke: '4:1-13' },
  { id: 'h12', section: 'Beginning of Jesus’ Ministry', date: 'AD 27', event: 'First Miracle: Water into Wine', location: 'Cana in Galilee', john: '2:1-11', mapPlaceId: 'cana' },
  { id: 'h13', section: 'Beginning of Jesus’ Ministry', date: 'AD 27', event: 'First Cleansing of the Temple', location: 'Jerusalem', john: '2:13-22', mapPlaceId: 'jerusalem' },
  { id: 'h14', section: 'Beginning of Jesus’ Ministry', date: 'AD 27', event: 'Nicodemus Visits Jesus at Night ("Born Again")', location: 'Jerusalem', john: '3:1-21', mapPlaceId: 'jerusalem' },
  { id: 'h15', section: 'Beginning of Jesus’ Ministry', date: 'AD 27', event: 'Samaritan Woman at Jacob’s Well', location: 'Sychar, Samaria', john: '4:5-42', mapPlaceId: 'sychar' },

  // GALILEAN MINISTRY
  { id: 'h16', section: 'The Galilean Ministry of Jesus', date: 'AD 27', event: 'Rejection at Nazareth & Move to Capernaum', location: 'Nazareth / Capernaum', matthew: '4:13-17', luke: '4:16-30', mapPlaceId: 'capernaum' },
  { id: 'h17', section: 'The Galilean Ministry of Jesus', date: 'AD 27', event: 'Calling of Four Fishermen (Peter, Andrew, James, John)', location: 'Sea of Galilee', matthew: '4:18-22', mark: '1:16-20', luke: '5:1-11', mapPlaceId: 'sea-of-galilee' },
  { id: 'h18', section: 'The Galilean Ministry of Jesus', date: 'AD 27', event: 'Healing of Paralyzed Man Lowered Through Roof', location: 'Capernaum', matthew: '9:1-8', mark: '2:1-12', luke: '5:17-26', mapPlaceId: 'capernaum' },
  { id: 'h19', section: 'The Galilean Ministry of Jesus', date: 'AD 27', event: 'Calling of Matthew (Levi)', location: 'Capernaum', matthew: '9:9-13', mark: '2:13-17', luke: '5:27-32', mapPlaceId: 'capernaum' },
  { id: 'h20', section: 'The Galilean Ministry of Jesus', date: 'AD 28', event: 'Selection of the Twelve Apostles', location: 'Near Capernaum', mark: '3:13-19', luke: '6:12-16', mapPlaceId: 'capernaum' },
  { id: 'h21', section: 'The Galilean Ministry of Jesus', date: 'AD 28', event: 'Sermon on the Mount (Beatitudes & Lord’s Prayer)', location: 'Near Capernaum', matthew: '5:1-7:29', luke: '6:20-49', mapPlaceId: 'capernaum' },
  { id: 'h22', section: 'The Galilean Ministry of Jesus', date: 'AD 28', event: 'Parables of the Kingdom (Sower, Mustard Seed, Pearl)', location: 'Sea of Galilee', matthew: '13:1-52', mark: '4:1-34', luke: '8:4-18', mapPlaceId: 'sea-of-galilee' },
  { id: 'h23', section: 'The Galilean Ministry of Jesus', date: 'AD 28', event: 'Calming the Storm on the Sea', location: 'Sea of Galilee', matthew: '8:23-27', mark: '4:35-41', luke: '8:22-25', mapPlaceId: 'sea-of-galilee' },
  { id: 'h24', section: 'The Galilean Ministry of Jesus', date: 'Spring AD 29', event: 'Feeding of the 5,000', location: 'Near Bethsaida', matthew: '14:13-21', mark: '6:30-44', luke: '9:10-17', john: '6:1-15', mapPlaceId: 'sea-of-galilee' },
  { id: 'h25', section: 'The Galilean Ministry of Jesus', date: 'Spring AD 29', event: 'Jesus Walks on Water', location: 'Sea of Galilee', matthew: '14:22-33', mark: '6:45-52', john: '6:16-21', mapPlaceId: 'sea-of-galilee' },
  { id: 'h26', section: 'The Galilean Ministry of Jesus', date: 'AD 29', event: 'Peter Confesses Jesus as the Christ', location: 'Caesarea Philippi', matthew: '16:13-20', mark: '8:27-30', luke: '9:18-21', mapPlaceId: 'caesarea-philippi' },
  { id: 'h27', section: 'The Galilean Ministry of Jesus', date: 'AD 29', event: 'The Transfiguration (with Moses & Elijah)', location: 'High Mountain (Hermon/Tabor)', matthew: '17:1-13', mark: '9:2-13', luke: '9:28-36' },

  // LATER JUDEAN & PEREAN MINISTRY
  { id: 'h28', section: 'Later Judean & Perean Ministry', date: 'Fall AD 29', event: 'Jesus: The Light of the World & Good Shepherd', location: 'Jerusalem', john: '8:12-10:21', mapPlaceId: 'jerusalem' },
  { id: 'h29', section: 'Later Judean & Perean Ministry', date: 'Fall AD 29', event: 'Parable of the Good Samaritan', location: 'Judea', luke: '10:25-37' },
  { id: 'h30', section: 'Later Judean & Perean Ministry', date: 'Winter AD 29', event: 'Parables of Lost Sheep, Lost Coin & Prodigal Son', location: 'Perea', luke: '15:1-32' },
  { id: 'h31', section: 'Later Judean & Perean Ministry', date: 'Early AD 30', event: 'Raising of Lazarus from the Dead', location: 'Bethany', john: '11:1-44', mapPlaceId: 'bethany' },
  { id: 'h32', section: 'Later Judean & Perean Ministry', date: 'Spring AD 30', event: 'Zacchaeus & Blind Bartimaeus Healed', location: 'Jericho', matthew: '20:29-34', mark: '10:46-52', luke: '18:35-19:10', mapPlaceId: 'jericho' },

  // FINAL WEEK (PASSION WEEK)
  { id: 'h33', section: 'Jesus’ Final Week in Jerusalem (Spring AD 30)', date: 'Sunday', event: 'Triumphal Entry into Jerusalem', location: 'Bethany to Jerusalem', matthew: '21:1-11', mark: '11:1-11', luke: '19:28-44', john: '12:12-19', mapPlaceId: 'jerusalem' },
  { id: 'h34', section: 'Jesus’ Final Week in Jerusalem (Spring AD 30)', date: 'Monday', event: 'Second Cleansing of the Temple', location: 'Jerusalem', matthew: '21:12-17', mark: '11:15-18', luke: '19:45-48', mapPlaceId: 'jerusalem' },
  { id: 'h35', section: 'Jesus’ Final Week in Jerusalem (Spring AD 30)', date: 'Tuesday', event: 'Olivet Discourse (Future & Return of Christ)', location: 'Mount of Olives', matthew: '24:1-25:46', mark: '13:1-37', luke: '21:5-36', mapPlaceId: 'jerusalem' },
  { id: 'h36', section: 'Jesus’ Final Week in Jerusalem (Spring AD 30)', date: 'Thursday PM', event: 'Washing Feet & The Last Supper', location: 'Upper Room, Jerusalem', matthew: '26:20-29', mark: '14:17-25', luke: '22:14-20', john: '13:1-30', mapPlaceId: 'jerusalem' },
  { id: 'h37', section: 'Jesus’ Final Week in Jerusalem (Spring AD 30)', date: 'Thursday Night', event: 'Farewell Discourse & High Priestly Prayer', location: 'Jerusalem', john: '14:1-17:26', mapPlaceId: 'jerusalem' },
  { id: 'h38', section: 'Jesus’ Final Week in Jerusalem (Spring AD 30)', date: 'Thu–Fri Night', event: 'Agony & Arrest in Gethsemane', location: 'Mount of Olives', matthew: '26:36-56', mark: '14:32-52', luke: '22:39-53', john: '18:1-12', mapPlaceId: 'jerusalem' },
  { id: 'h39', section: 'Jesus’ Final Week in Jerusalem (Spring AD 30)', date: 'Friday AM', event: 'Trials before Annas, Caiaphas, Sanhedrin & Pilate', location: 'Jerusalem', matthew: '26:57-27:26', mark: '14:53-15:15', luke: '22:54-23:25', john: '18:13-19:16', mapPlaceId: 'jerusalem' },
  { id: 'h40', section: 'Jesus’ Final Week in Jerusalem (Spring AD 30)', date: 'Friday', event: 'Crucifixion, Death & Burial of Jesus', location: 'Golgotha, Jerusalem', matthew: '27:31-61', mark: '15:20-47', luke: '23:26-56', john: '19:17-42', mapPlaceId: 'jerusalem' },

  // RESURRECTION TO ASCENSION
  { id: 'h41', section: 'Resurrection Through Ascension (AD 30)', date: 'Sunday Dawn', event: 'Empty Tomb & Appearance to Mary Magdalene', location: 'Jerusalem', matthew: '28:1-10', mark: '16:1-8', luke: '24:1-12', john: '20:1-18', mapPlaceId: 'jerusalem' },
  { id: 'h42', section: 'Resurrection Through Ascension (AD 30)', date: 'Sunday PM', event: 'Walk to Emmaus & Appearance to Disciples', location: 'Emmaus / Jerusalem', luke: '24:13-43', john: '20:19-25' },
  { id: 'h43', section: 'Resurrection Through Ascension (AD 30)', date: 'One Week Later', event: 'Appearance to Thomas ("My Lord and my God!")', location: 'Jerusalem', john: '20:26-29', mapPlaceId: 'jerusalem' },
  { id: 'h44', section: 'Resurrection Through Ascension (AD 30)', date: '40 Days', event: 'Breakfast by Sea of Galilee & Restoration of Peter', location: 'Sea of Galilee', john: '21:1-25', mapPlaceId: 'sea-of-galilee' },
  { id: 'h45', section: 'Resurrection Through Ascension (AD 30)', date: '40 Days', event: 'The Great Commission & Ascension', location: 'Galilee / Mount of Olives', matthew: '28:16-20', luke: '24:50-53', mapPlaceId: 'jerusalem' },
];
