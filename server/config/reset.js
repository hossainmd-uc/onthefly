import { pool } from "./database.js";
import './dotenv.js'
import {fileURLToPath} from 'url'
import path, { dirname } from 'path'
import fs from 'fs'

const currentPath = fileURLToPath(import.meta.url)

const tripsFile = fs.readFileSync(path.join(dirname(currentPath), '../config/data/data.json'))

const tripsData = JSON.parse(tripsFile)

async function createTripsTable() {
     const createTripsTableQuery = `
      DROP TABLE IF EXISTS trips CASCADE;

      CREATE TABLE IF NOT EXISTS trips (
          id serial PRIMARY KEY,
          title varchar(100) NOT NULL,
          description varchar(500) NOT NULL,
          img_url text NOT NULL,
          num_days integer NOT NULL,
          start_date date NOT NULL,
          end_date date NOT NULL,
          total_cost money NOT NULL
      );`

      try {
        const res = await pool.query(createTripsTableQuery)
        console.log('🎉 trips table created successfully')
      } catch (error) {
        console.error('⚠️ error creating trips table', error)
      }

}

async function seedTripsTable() {
    await createTripsTable();

    tripsData.forEach((trip) => {
        const insertQuery = {
    text: 'INSERT INTO trips (title, description, img_url, num_days, start_date, end_date, total_cost) VALUES ($1, $2, $3, $4, $5, $6, $7)'}

    const values = [
        trip.title,
        trip.description,
        trip.img_url,
        trip.num_days,
        trip.start_date,
        trip.end_date,
        trip.total_cost]
    
    pool.query(insertQuery, values, (err, res) => {
        if (err) {
            console.error('⚠️ error inserting trip', err)
            return
        }
        console.log(`✅ ${trip.title} added successfully`)

    })


    })
}




async function createDestinationsTable(){

    const createDestinationsTableQuery = `
    
    DROP TABLE IF EXISTS destinations CASCADE;

    CREATE TABLE IF NOT EXISTS destinations(
    id serial PRIMARY KEY,
    destination VARCHAR(100) NOT NULL,
    description VARCHAR(150)  NOT NULL,
    city VARCHAR(100)  NOT NULL,
    img_url text  NOT NULL,
    flag_img_url text  NOT NULL
    );
    
    
    `

    try {
        const res = await pool.query(createDestinationsTableQuery)
        console.log('🎉 destinations table created successfully')
    } catch (error) {   
        console.error('⚠️ error creating trips table', error)
    }

}
createDestinationsTable();

const createActivitiesTable = async () => {

    await seedTripsTable();

    const createActivitiesTableQuery = `
        CREATE TABLE IF NOT EXISTS activities (
            id serial PRIMARY KEY,
            trip_id int NOT NULL,
            activity varchar(100) NOT NULL,
            num_votes integer DEFAULT 0,
            FOREIGN KEY(trip_id) REFERENCES trips(id)
        );
    `

        try {
            const res = await pool.query(createActivitiesTableQuery)
            console.log('🎉 activities table created successfully')
        } catch (error) {   
            console.error('⚠️ error creating trips table', error)
        }
}

const createTripsDestinationsTable = async () => {

    await createActivitiesTable();

  const createTripsDestinationsTableQuery = `
      CREATE TABLE IF NOT EXISTS trips_destinations (
          trip_id int NOT NULL,
          destination_id int NOT NULL,
          PRIMARY KEY (trip_id, destination_id),
          FOREIGN KEY (trip_id) REFERENCES trips(id) ON UPDATE CASCADE,
          FOREIGN KEY (destination_id) REFERENCES destinations(id) ON UPDATE CASCADE
      );
  `

  try {
        const res = await pool.query(createTripsDestinationsTableQuery)
        console.log('🎉 trips-destinations table created successfully')
    } catch (error) {   
        console.error('⚠️ error creating trips table', error)
    }
}


const createUsersTable = async () => {
  const createUsersTableQuery = `
      CREATE TABLE IF NOT EXISTS users (
          id serial PRIMARY KEY,
          githubid integer NOT NULL,
          username varchar(100) NOT NULL,
          avatarurl varchar(500) NOT NULL,
          accesstoken varchar(500) NOT NULL
      );
  `

    try {
        const res = await pool.query(createUsersTableQuery)
        console.log('🎉 users table created successfully')
    } catch (error) {   
        console.error('⚠️ error creating trips table', error)
    }
}

const createTripsUsersTable = async () => {

    await createTripsDestinationsTable();
    await createUsersTable();


    const createTripsUsersTableQuery = `
        CREATE TABLE IF NOT EXISTS trips_users (
            trip_id int NOT NULL,
            user_id int NOT NULL,
            PRIMARY KEY (trip_id, user_id),
            FOREIGN KEY (trip_id) REFERENCES trips(id) ON UPDATE CASCADE,
            FOREIGN KEY (user_id) REFERENCES users(id) ON UPDATE CASCADE
        );
    `

    try {
        const res = await pool.query(createTripsUsersTableQuery)
        console.log('🎉 trips-users table created successfully')
    } catch (error) {   
        console.error('⚠️ error creating trips table', error)
    }
}

createTripsUsersTable();