import { Component, DestroyRef, inject, OnInit, signal } from '@angular/core';

import { Place } from '../place.model';
import { PlacesComponent } from '../places.component';
import { PlacesContainerComponent } from '../places-container/places-container.component';
import { HttpClient } from '@angular/common/http';
import { catchError, map, throwError } from 'rxjs';
import { PlacesService } from '../places.service';

@Component({
  selector: 'app-available-places',
  standalone: true,
  templateUrl: './available-places.component.html',
  styleUrl: './available-places.component.css',
  imports: [PlacesComponent, PlacesContainerComponent],
})
export class AvailablePlacesComponent implements OnInit {
  places = signal<Place[] | undefined>(undefined);
  isFetching = signal(false);
  error = signal('');
  private placesService = inject(PlacesService);
  private destroyRef = inject(DestroyRef);
  ngOnInit(): void {
    this.isFetching.set(true);
    const subscription = this.placesService.loadAvailablePlaces().subscribe({
      // next: (response) => {
      //   console.log(response);
      //   console.log(response.body?.places);
      next: (resData) => {
        this.places.set(resData);
        console.log(resData);
        // console.log(resData.places);
        // next: (events) => {
        //   console.log(events); // now you can configure functionalities based on these events
      },
      // error: (error) => {
      //   console.log(error);
      //   this.error.set('Something went wrong! please try again later!!!');
      // },
      error: (error: Error) => {
        this.error.set(error.message);
      },
      // angular will produce an error if we dont have internet or we have error response
      complete: () => {
        this.isFetching.set(false);
      },
    });
    // here as value will be emitted one time, so you dont need to unsubscribe but its a good practice to do so though.
    this.destroyRef.onDestroy(() => {
      subscription.unsubscribe();
    });
  }

  onSelectPlace(selectedPlace: Place) {
    const subscription = this.placesService
      .addPlaceToUserPlaces(selectedPlace)
      .subscribe({
        next: (resData) => console.log(resData),
      });
    this.destroyRef.onDestroy(() => {
      subscription.unsubscribe();
    });
  }
}
