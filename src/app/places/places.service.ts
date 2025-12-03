import { inject, Injectable, signal } from '@angular/core';

import { Place } from './place.model';
import { HttpClient } from '@angular/common/http';
import { catchError, map, tap, throwError } from 'rxjs';
import { ErrorService } from '../shared/error.service';

@Injectable({
  providedIn: 'root',
})
export class PlacesService {
  private userPlaces = signal<Place[]>([]);
  private httpClient = inject(HttpClient);
  private errorService = inject(ErrorService);
  loadedUserPlaces = this.userPlaces.asReadonly();

  loadAvailablePlaces() {
    return this.fetchPlaces(
      'http://localhost:3000/places',
      'Something went wrong! please try again later!!!'
    );
  }

  loadUserPlaces() {
    return this.fetchPlaces(
      'http://localhost:3000/user-places',
      'Something went wrong! please try again later!!!'
    ).pipe(
      tap({
        next: (userPlaces) => this.userPlaces.set(userPlaces),
      })
    );
  }

  addPlaceToUserPlaces(place: Place) {
    const prevPlaces = this.userPlaces();

    if (!prevPlaces.some((p) => p.id === place.id)) {
      this.userPlaces.set([...prevPlaces, place]);
    }

    // this.userPlaces.update((prevPlaces) => [...prevPlaces, place]);
    return this.httpClient
      .put('http://localhost:3000/user-places', {
        // placeId,
        placeId: place.id,
        // placeId: placeId,
      })
      .pipe(
        catchError((error) => {
          this.userPlaces.set(prevPlaces);
          this.errorService.showError('failed to store selected place');
          return throwError(() => new Error('failed to store selected place'));
        })
      );
  }

  removeUserPlace(place: Place) {
    const userPlaces = this.userPlaces();
    if (userPlaces.some((p) => p.id === place.id)) {
      this.userPlaces.set(userPlaces.filter((p) => place.id !== p.id));
    }
    return this.httpClient
      .delete(`http://localhost:3000/user-places/${place.id}`)
      .pipe(
        catchError((error) => {
          this.userPlaces.set(userPlaces);
          this.errorService.showError('failed to delete selected place');
          return throwError(() => new Error('failed to delete selected place'));
        })
      );
  }
  private fetchPlaces(url: string, errorMessage: string) {
    return this.httpClient
      .get<{ places: Place[] }>(
        url
        //   , {
        //   // observe: 'response',
        //   observe: 'events', // runs on every event like request sent and then response got
        // }
      )
      .pipe(
        map((resData) => resData.places),
        catchError((error, obs) => {
          // again its not suitable for this case but it can be useful for some cases
          console.log(error);
          return throwError(() => {
            return new Error(errorMessage);
          });
        })
      ); //not really need for this case but for learning purpose
  }
}
