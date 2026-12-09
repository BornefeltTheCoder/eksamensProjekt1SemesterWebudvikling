//Midlertidig fil til at teste om jeg kan få navigationen til at virke inden vi får vores JSON data.

import {Farm, Stald} from "./classes.js";

//testdata: fem stalde med navn og to talværdier for antal stier og kapacitet
const stalde = [
    new Stald("gyltestald", 6, 4),
    new Stald("løbestald", 6, 4),
    new Stald("drægtighedsstald", 8, 4),
    new Stald("farestald", 6, 4),
    new Stald("testen", 6, 4)
];

//tomt array for soer. listen fylde ud når der kommer rigtigt data
const soer = [];
//opretter farm objekt med stalde og soer.
export const farm = new Farm(stalde, soer);

