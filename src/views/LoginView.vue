<script lang="ts" setup></script>
<template>
  <v-app>
    <v-container class="d-flex justify-center fill-height" fluid>
      <v-row>
        <v-col>
          <v-card class="mx-auto pa-12 pb-8" elevation="10" max-width="600">
            <v-card-title class="text-h6 text-md-h5 text-center text-lg-h4"
              >Iniciar sesión</v-card-title
            >
            <v-form>
              <v-text-field label="Email" variant="outlined" />
              <v-text-field label="Contraseña" variant="outlined" type="password" />
              <v-btn size="large" color="primary" block> Iniciar sesión </v-btn>
              <v-card-text class="text-start">
                ¿No tienes una cuenta?
                <a
                  class="text-blue text-decoration-none"
                  href="#"
                  rel="noopener noreferrer"
                  target="_blank"
                >
                  Registrate <v-icon icon="mdi-chevron-right" />
                </a>
              </v-card-text>
            </v-form>
          </v-card>
        </v-col>
      </v-row>
    </v-container>
  </v-app>
</template>
