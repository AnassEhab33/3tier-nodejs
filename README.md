A demonstration of Docker to implement a simple 3 tier architecture

* frontend will be able to access the mid-tier
* mid-tier will be able to access the db

In order to run this in docker, simply type ```docker-compose up``` at the command prompt. Docker will then create the [MongoDB](https://www.mongodb.com/) from the stock [mongo](https://hub.docker.com/_/mongo) image. The api uses [nodejs](https://nodejs.org/) with [express](http://expressjs.com/) and is built from a [node:alpine](https://hub.docker.com/_/node) image. The front end uses [ReactJS](https://reactjs.org/) and built from a [node:alpine](https://hub.docker.com/_/node) image.

## Backend Mongo connection

The backend reads MongoDB URL from `MONGO_URI`.

- Default for local backend runs: `mongodb://localhost:27017/todos`
- For Docker network runs (with Mongo service/container named `mongo`): `mongodb://mongo:27017/todos`

Examples:

- Local backend:
  - `npm start`
- Backend container + Mongo container on same Docker network:
  - `docker network create appnet`
  - `docker run -d --name mongo --network appnet mongo:7`
  - `docker run --name backend --network appnet -e MONGO_URI=mongodb://mongo:27017/todos -p 3002:3001 backend:1`