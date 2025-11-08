const template = (admin, password) => {
  return `
  <!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Admin Account Created - Yougazine</title>
    <link
      rel="stylesheet"
      href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css"
    />
    <link
      href="https://cdn.jsdelivr.net/npm/bootstrap@5.0.2/dist/css/bootstrap.min.css"
      rel="stylesheet"
      integrity="sha384-EVSTQN3/azprG1Anm3QDgpJLIm9Nao0Yz1ztcQTwFspd3yD65VohhpuuCOmLASjC"
      crossorigin="anonymous"
    />

    <style>
      @import url('https://fonts.googleapis.com/css2?family=Inter:wght@100..900&display=swap');
      p,
      h1,
      h2,
      h3,
      h4,
      h5,
      h6 {
        padding: 0;
        margin: 0;
      }

      .you-container .you-img {
        width: 221px;
        height: 40px;
      }
      @media (max-width: 760px) {
        .you-container .you-img {
          width: 150px;
          height: 25px;
        }
      }
      @media (max-width: 578px) {
        .you-container .you-img {
          width: 130px;
          height: 25px;
        }
      }
    </style>
  </head>

  <body style="background: #f5f8ff">
    <div class="container you-container">
      <div class="row d-flex justify-content-center">
        <div class="col-lg-7 col-md-11 col-12">
          <div class="youbody px-5 my-5 pb-5" style="background: #fff">
            <div class="logo text-center" style="padding-top: 54px">
              <a href="#"
                ><img
                  src="https://res.cloudinary.com/dlwp5xlka/image/upload/v1723541313/You-logo_ff7xeo.png"
                  alt="Admin account successfully created "
                  class="img-fluid you-img"
              /></a>
            </div>
            <div
              style="
                font-family: Inter;
                font-size: 13px;
                line-height: 18px;
                color: #344054;
                padding-top: 24px;
              "
            >
              <p
                style="
                  font-family: Inter;
                  font-size: 13px;
                  line-height: 28px;
                  color: #344054;
                  font-weight: semibold;
                  padding-top: 24px;
                "
              >
                Hi ${admin},
              </p>
              <p
                style="
                  font-family: Inter;
                  font-size: 13px;
                  line-height: 28px;
                  color: #344054;
                  font-weight: semibold;
                  padding-top: 14px;
                "
              >
                You have been made an admin to the Yougazine project
              </p>
              <p
                style="
                  font-family: Inter;
                  font-size: 13px;
                  line-height: 28px;
                  color: #344054;
                  font-weight: semibold;
                  padding-top: 14px;
                  margin-bottom: 30px;
                "
              >
                Please use the password below to login to your account
              </p>
              <p
                style="
                  font-family: Inter;
                  font-size: 13px;
                  line-height: 28px;
                  color: #344054;
                  font-weight: semibold;
                  padding-top: 27px;
                  margin-bottom: 30px;
                "
              >
                <b>${password}</b>
              </p>

              <p
                style="
                  font-family: Inter;
                  font-size: 13px;
                  line-height: 28px;
                  color: #344054;
                  font-weight: semibold;
                  padding-top: 27px;
                "
              >
                If you need any assistance, feel free to reply to this email. We
                are always here to help.
              </p>

              <div
                class="fw-bold"
                style="
                  font-family: Inter;
                  font-size: 13px;
                  line-height: 21px;
                  color: #344054;
                  padding-top: 24px;
                "
              >
                <p>Best regards,</p>
                <p>Yougazine</p>
              </div>
            </div>

            <!-- footer -->
            <div
              class="mt-4"
              style="
                padding: 28px 18px 28px 18px;
                background-color: #f9fafb;
                font-size: 13px;
                line-height: 24px;
              "
            >
              <div>
                <p>
                  Need help?
                  <a href="#" style="color: #fd03b2"
                    >Contact our support team</a
                  >
                  or no longer interested in our newsletters?
                  <a href="#" style="color: #fd03b2">Unsubscribe here.</a> Want
                  to give us feedback? Let us know what you think on our
                  <a href="#" style="color: #fd03b2">feedback site.</a>
                </p>
              </div>
              <div class="icon mt-3" style="display: flex; gap: 12px">
                <a
                  href="https://www.facebook.com/yougazine"
                  target="_blank"
                  style="font-size: 16px; color: #344054"
                  ><i class="fa-brands fa-facebook-f"></i
                ></a>
                <a
                  href="https://x.com/yougazinedotcom?t=Nj92g1wjOWFNJJTvf4KK1A&s=09"
                  target="_blank"
                  style="font-size: 16px; color: #344054"
                  ><i class="fa-brands fa-twitter"></i
                ></a>
                <a
                  href="https://www.instagram.com/yougazine?igsh=MTZ2ZHB4djV3c2JrdQ=="
                  target="_blank"
                  style="font-size: 16px; color: #344054"
                  ><i class="fa-brands fa-instagram"></i
                ></a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    <!-- script -->
    <script
      src="https://cdn.jsdelivr.net/npm/bootstrap@5.0.2/dist/js/bootstrap.bundle.min.js"
      integrity="sha384-MrcW6ZMFYlzcLA8Nl+NtUVF0sA7MsXsP1UyJoMp4YLEuNSfAP+JcXn/tWtIaxVXM"
      crossorigin="anonymous"
    ></script>
  </body>
</html>

  `;
};

module.exports = template;
